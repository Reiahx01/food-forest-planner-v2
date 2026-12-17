import { describe, expect, it } from "vitest";
import { plantById, plants } from "../../../packages/data/src/index.ts";
import {
  FUNCTION_LABELS,
  REQUIRED_FUNCTIONS,
  plantsForZoneAndSun,
} from "./plants.ts";

describe("plants module logic", () => {
  it("keeps seed data reachable and schema-valid via the data package", () => {
    expect(plants.length).toBeGreaterThanOrEqual(5);
    expect(plantById("apple")?.commonName).toBe("Apple");
    expect(plantById("does-not-exist")).toBeUndefined();
  });

  it("labels every required guild function", () => {
    expect(REQUIRED_FUNCTIONS.length).toBe(5);
    for (const fn of REQUIRED_FUNCTIONS) {
      expect(FUNCTION_LABELS[fn].length).toBeGreaterThan(0);
    }
  });

  it("filters by zone and sun without dropping every match", () => {
    const matches = plantsForZoneAndSun(plants, 6, "full");
    expect(matches.some((p) => p.id === "apple")).toBe(true);
    expect(plantsForZoneAndSun(plants, 1, "shade")).toEqual([]);
  });
});
