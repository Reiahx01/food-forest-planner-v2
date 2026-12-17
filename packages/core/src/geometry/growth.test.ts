import { describe, expect, it } from "vitest";
import { canopyRadiusAtYear, distanceFeet } from "./growth.ts";

describe("canopyRadiusAtYear", () => {
  it("grows monotonically toward the mature radius", () => {
    let previous = canopyRadiusAtYear({
      matureRadiusFeet: 10,
      yearsToMaturity: 20,
      year: 1,
    });
    for (const year of [3, 5, 10, 20, 30, 60]) {
      const next = canopyRadiusAtYear({
        matureRadiusFeet: 10,
        yearsToMaturity: 20,
        year,
      });
      expect(next).toBeGreaterThanOrEqual(previous);
      expect(next).toBeLessThanOrEqual(10);
      previous = next;
    }
    expect(previous).toBe(10);
  });

  it("returns zero for non-positive years", () => {
    expect(
      canopyRadiusAtYear({ matureRadiusFeet: 8, yearsToMaturity: 10, year: 0 }),
    ).toBe(0);
  });

  it("rejects bad inputs", () => {
    expect(() =>
      canopyRadiusAtYear({ matureRadiusFeet: -2, yearsToMaturity: 5, year: 2 }),
    ).toThrow(RangeError);
  });
});

describe("distanceFeet", () => {
  it("computes planar distance", () => {
    expect(
      distanceFeet({ xFeet: 0, yFeet: 0 }, { xFeet: 3, yFeet: 4 }),
    ).toBe(5);
  });
});
