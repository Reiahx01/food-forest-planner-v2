import { PLANT_FUNCTIONS } from "../../../packages/core/src/schemas/plants.ts";
import type { CompanionEdge } from "../../../packages/core/src/schemas/companions.ts";
import type { Plant } from "../../../packages/core/src/schemas/plants.ts";

/** Every guild function a complete planting should cover. */
export const REQUIRED_GUILD_FUNCTIONS = PLANT_FUNCTIONS;

/**
 * Companion edges that count as support when building a guild around a plant.
 */
export function supportingEdges(
  edges: readonly CompanionEdge[],
  centerId: string,
): CompanionEdge[] {
  return edges.filter(
    (edge) =>
      (edge.a === centerId || edge.b === centerId) &&
      (edge.type === "helps" || edge.type === "attracts-beneficials"),
  );
}

/** Ids of the plants linked to the center by supporting edges. */
export function guildMemberIds(
  edges: readonly CompanionEdge[],
  centerId: string,
): string[] {
  return supportingEdges(edges, centerId).map((edge) =>
    edge.a === centerId ? edge.b : edge.a,
  );
}

/**
 * Guild-builder core: which required functions are still uncovered by the
 * center plant plus its chosen companions.
 */
export function missingGuildFunctions(
  center: Plant,
  companions: readonly Plant[],
): string[] {
  const covered = new Set<string>([
    ...center.functions,
    ...companions.flatMap((plant) => [...plant.functions]),
  ]);
  return REQUIRED_GUILD_FUNCTIONS.filter((fn) => !covered.has(fn));
}
