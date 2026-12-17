import { describe, expect, it } from "vitest";
import { plants } from "../../../packages/data/src/index.ts";
import {
  TIMELINE_YEARS,
  buildTimeline,
} from "./timeline.ts";

describe("succession timeline logic", () => {
  it("builds a row per canopy plant with radii for every design year", () => {
    const rows = buildTimeline(plants);
    expect(rows.length).toBeGreaterThanOrEqual(4);
    expect(rows.some((row) => row.label === "Apple")).toBe(true);
    for (const row of rows) {
      expect(Object.keys(row.radii).sort((a, b) => a - b)).toEqual(
        [...TIMELINE_YEARS].map(String),
      );
    }
  });

  it("grows every plant monotonically and never past maturity", () => {
    for (const row of buildTimeline(plants)) {
      let previous = -1;
      for (const year of TIMELINE_YEARS) {
        const radius = row.radii[year];
        expect(radius).toBeGreaterThanOrEqual(previous);
        expect(radius).toBeLessThanOrEqual(row.matureRadiusFeet);
        previous = radius;
      }
      expect(row.radii[20]).toBeLessThanOrEqual(row.matureRadiusFeet);
      expect(row.radii[20]).toBeGreaterThan(row.radii[1]);
    }
  });
});
