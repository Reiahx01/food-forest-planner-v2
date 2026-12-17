import { describe, expect, it } from "vitest";
import {
  imageFeetSize,
  pxPerFoot,
  pxToFeet,
} from "./calibration";
import { addObject, applyKeyboard, removeObject } from "./shapes";

describe("scale calibration", () => {
  it("derives pixels-per-foot from two points and a known length", () => {
    const perFoot = pxPerFoot(
      { xFeet: 0, yFeet: 0 },
      { xFeet: 600, yFeet: 0 },
      50,
    );
    expect(perFoot).toBe(12);
    const feet = imageFeetSize({ width: 1200, height: 600 }, perFoot);
    expect(feet).toEqual({ width: 100, height: 50 });
    expect(pxToFeet({ xFeet: 120, yFeet: 240 }, perFoot)).toEqual({
      xFeet: 10,
      yFeet: 20,
    });
  });

  it("rejects zero-length lines and non-positive known distances", () => {
    expect(() => pxPerFoot({ xFeet: 1, yFeet: 1 }, { xFeet: 1, yFeet: 1 }, 10)).toThrow(
      RangeError,
    );
    expect(() => pxPerFoot({ xFeet: 0, yFeet: 0 }, { xFeet: 10, yFeet: 0 }, 0)).toThrow(
      RangeError,
    );
    expect(() => imageFeetSize({ width: 10, height: 10 }, 0)).toThrow(RangeError);
  });
});

describe("map object keyboard operations", () => {
  const base = addObject([], "tree", { xFeet: 10, yFeet: 10 });

  it("adds objects with unique ids and labels", () => {
    const two = addObject(base, "shrub", { xFeet: 2, yFeet: 2 });
    expect(two).toHaveLength(2);
    expect(new Set(two.map((object) => object.id)).size).toBe(2);
  });

  it("moves the selected object with arrow keys", () => {
    const moved = applyKeyboard(base, base[0]!.id, "ArrowRight", false);
    expect(moved?.objects[0]?.center.xFeet).toBe(11);
    expect(moved?.message).toContain("Moved");
  });

  it("resizes with shift plus arrows and never shrinks below one foot", () => {
    const grown = applyKeyboard(base, base[0]!.id, "ArrowUp", true);
    expect(grown?.objects[0]?.radiusFeet).toBe(4);
    const shrunk = applyKeyboard(
      grown?.objects ?? base,
      base[0]!.id,
      "ArrowDown",
      true,
      10,
    );
    expect(shrunk?.objects[0]?.radiusFeet).toBe(1);
  });

  it("removes with Delete and ignores unrelated keys", () => {
    expect(applyKeyboard(base, base[0]!.id, "Enter", false)).toBeNull();
    const removed = applyKeyboard(base, base[0]!.id, "Delete", false);
    expect(removed?.objects).toEqual([]);
    expect(removeObject(base, base[0]!.id)).toEqual([]);
  });

  it("returns null for an unknown selection", () => {
    expect(applyKeyboard(base, "missing", "ArrowUp", false)).toBeNull();
  });
});
