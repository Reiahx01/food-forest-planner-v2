import { describe, expect, it } from "vitest";
import { PlantSchema } from "../../../packages/core/src/schemas/plants.ts";
import { CompanionGraphSchema } from "../../../packages/core/src/schemas/companions.ts";
import plantsJson from "./plants.json";
import graphJson from "./companion-graph.json";

describe("seed data contract", () => {
  it("validates every seed plant against PlantSchema", () => {
    const parsed = PlantSchema.array().parse(plantsJson);
    expect(parsed.length).toBeGreaterThanOrEqual(5);
    expect(parsed.length).toBeLessThanOrEqual(10);
    expect(new Set(parsed.map((p) => p.id)).size).toBe(parsed.length);
    for (const plant of parsed) {
      expect(plant.sources.length).toBeGreaterThanOrEqual(1);
      expect(plant.provenance).toBe("curated");
    }
  });

  it("validates the companion graph and keeps edge endpoints in the plant list", () => {
    const graph = CompanionGraphSchema.parse(graphJson);
    const ids = new Set(
      PlantSchema.array().parse(plantsJson).map((p) => p.id),
    );
    expect(graph.edges.length).toBeGreaterThan(0);
    for (const edge of graph.edges) {
      expect(ids.has(edge.a), `unknown edge endpoint ${edge.a}`).toBe(true);
      expect(ids.has(edge.b), `unknown edge endpoint ${edge.b}`).toBe(true);
      expect(edge.source.length).toBeGreaterThan(0);
    }
  });
});
