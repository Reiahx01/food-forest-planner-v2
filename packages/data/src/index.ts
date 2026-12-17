import {
  CompanionGraphSchema,
  PlantSchema,
  type CompanionGraph,
  type Plant,
} from "../../../packages/core/src/index.ts";
import plantsJson from "./plants.json";
import graphJson from "./companion-graph.json";

// Fail fast at import time if the seed data drifts from the schemas. Seed data
// is JSON so it stays diffable; the schemas are the contract.
const parsedPlants = PlantSchema.array().parse(plantsJson);
const parsedGraph = CompanionGraphSchema.parse(graphJson);

/** Seed plant library, validated against the core PlantSchema. */
export const plants: readonly Plant[] = parsedPlants;

/** Seed companion graph, validated against the core CompanionGraphSchema. */
export const companionGraph: CompanionGraph = parsedGraph;

export function plantById(id: string): Plant | undefined {
  return plants.find((plant) => plant.id === id);
}

/** Plants that help or attract beneficials for the given plant id. */
export function companionsFor(plantId: string) {
  return companionGraph.edges.filter(
    (edge) =>
      (edge.a === plantId || edge.b === plantId) &&
      (edge.type === "helps" || edge.type === "attracts-beneficials"),
  );
}
