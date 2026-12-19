import { describe, expect, it } from "vitest";
import {
  MAP_OBJECT_KINDS,
  MAP_SHAPE_KINDS,
  MapPlanSchema,
  MapShapeSchema,
  OPEN_MAP_SHAPE_KINDS,
  StoredMapPlanSchema,
} from "../../../packages/core/src/schemas/map.ts";
import {
  DEFAULT_HOUSE_HEIGHT_FEET,
  OPEN_SHAPE_KINDS,
  SHAPE_KINDS,
  addShape,
  applyShapeKeyboard,
  describeNorth,
  describeSize,
  minCorners,
  normalizeDegrees,
  outlineLengthFt,
  polygonAreaSqFt,
  setShapeHeight,
} from "./outlines.ts";
import { OBJECT_KINDS, addObject } from "./shapes.ts";

const square = [
  { xFeet: 0, yFeet: 0 },
  { xFeet: 10, yFeet: 0 },
  { xFeet: 10, yFeet: 10 },
  { xFeet: 0, yFeet: 10 },
];

describe("editor kinds stay in step with the saved data format", () => {
  it("matches the schema's outline and marker kinds", () => {
    expect([...SHAPE_KINDS]).toEqual([...MAP_SHAPE_KINDS]);
    expect([...OPEN_SHAPE_KINDS]).toEqual([...OPEN_MAP_SHAPE_KINDS]);
    expect([...OBJECT_KINDS]).toEqual([...MAP_OBJECT_KINDS]);
  });
});

describe("outline math", () => {
  it("measures area and perimeter of a closed outline", () => {
    expect(polygonAreaSqFt(square)).toBe(100);
    expect(polygonAreaSqFt([...square].reverse())).toBe(100);
    expect(outlineLengthFt(square, true)).toBe(40);
  });

  it("measures an open line without closing it", () => {
    const fence = [
      { xFeet: 0, yFeet: 0 },
      { xFeet: 3, yFeet: 4 },
      { xFeet: 3, yFeet: 10 },
    ];
    expect(outlineLengthFt(fence, false)).toBe(11);
    expect(describeSize({ kind: "fence", points: fence })).toBe("11 ft long");
    expect(describeSize({ kind: "patio", points: square })).toBe("100 sq ft");
  });

  it("needs three corners for areas and two for lines", () => {
    expect(minCorners("house")).toBe(3);
    expect(minCorners("path")).toBe(2);
  });
});

describe("adding and editing outlines", () => {
  it("adds a house with a starting height and a readable label", () => {
    const result = addShape([], "house", square);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.shape.label).toBe("House 1");
    expect(result.shape.heightFeet).toBe(DEFAULT_HOUSE_HEIGHT_FEET);
    const second = addShape(result.shapes, "patio", square);
    expect(second.ok && second.shape.id).not.toBe(result.shape.id);
    expect(second.ok && second.shape.heightFeet).toBeUndefined();
  });

  it("explains why an outline with too few corners is refused", () => {
    const result = addShape([], "bed", square.slice(0, 2));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.message).toContain("at least 3 corners");
  });

  it("moves a whole outline with arrow keys and removes it with Delete", () => {
    const added = addShape([], "driveway", square);
    if (!added.ok) throw new Error("expected the driveway to be added");
    const moved = applyShapeKeyboard(added.shapes, added.shape.id, "ArrowRight");
    expect(moved?.shapes[0]?.points.map((point) => point.xFeet)).toEqual([1, 11, 11, 1]);
    expect(moved?.message).toContain("Moved Driveway 1");
    expect(applyShapeKeyboard(added.shapes, added.shape.id, "Enter")).toBeNull();
    expect(applyShapeKeyboard(added.shapes, added.shape.id, "Delete")?.shapes).toEqual([]);
    expect(applyShapeKeyboard(added.shapes, "missing", "ArrowUp")).toBeNull();
  });

  it("sets a valid height and ignores nonsense", () => {
    const added = addShape([], "house", square);
    if (!added.ok) throw new Error("expected the house to be added");
    expect(setShapeHeight(added.shapes, added.shape.id, 22.04)[0]?.heightFeet).toBe(22);
    expect(setShapeHeight(added.shapes, added.shape.id, -3)[0]?.heightFeet).toBe(
      DEFAULT_HOUSE_HEIGHT_FEET,
    );
  });
});

describe("north direction", () => {
  it("wraps bearings into 0 to 359 and describes them in words", () => {
    expect(normalizeDegrees(-15)).toBe(345);
    expect(normalizeDegrees(360)).toBe(0);
    expect(normalizeDegrees(Number.NaN)).toBe(0);
    expect(describeNorth(0)).toContain("straight up");
    expect(describeNorth(90)).toContain("to the right");
    expect(describeNorth(200)).toContain("straight down");
  });
});

describe("saved plan format", () => {
  const base = {
    imageFileName: "plan.jpg",
    imagePx: { width: 1200, height: 800 },
    objects: addObject([], "utility", { xFeet: 5, yFeet: 5 }),
  };

  it("loads plans saved before outlines existed", () => {
    const parsed = MapPlanSchema.parse({
      ...base,
      calibration: { aPx: { xFeet: 0, yFeet: 0 }, bPx: { xFeet: 120, yFeet: 0 }, lengthFeet: 10 },
    });
    expect(parsed.shapes).toEqual([]);
    expect(parsed.northDegrees).toBe(0);
  });

  it("stores a plan whose scale is not set yet, but never saves one", () => {
    expect(StoredMapPlanSchema.safeParse(base).success).toBe(true);
    expect(MapPlanSchema.safeParse(base).success).toBe(false);
  });

  it("refuses a closed outline with two corners but accepts a two-point fence", () => {
    const twoPoints = square.slice(0, 2);
    const shape = { id: "shape-1", label: "x", points: twoPoints };
    expect(MapShapeSchema.safeParse({ ...shape, kind: "house" }).success).toBe(false);
    expect(MapShapeSchema.safeParse({ ...shape, kind: "fence" }).success).toBe(true);
  });
});
