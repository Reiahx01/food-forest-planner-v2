import type { Plant } from "../../../packages/core/src/schemas/plants.ts";
import { PLANT_FUNCTIONS } from "../../../packages/core/src/schemas/plants.ts";

/** Every job a full guild should cover. */
export const REQUIRED_FUNCTIONS = PLANT_FUNCTIONS;

/** Plain-language labels for the machine-readable function ids. */
export const FUNCTION_LABELS: Record<(typeof PLANT_FUNCTIONS)[number], string> = {
  "nitrogen-fixer": "Adds nitrogen to the soil",
  "dynamic-accumulator": "Pulls minerals up from deep soil",
  pollinator: "Feeds pollinators",
  "pest-confuser": "Confuses pests with scent",
  groundcover: "Covers and shades the soil",
};

export function plantFunctions(plant: Plant): string[] {
  return [...plant.functions];
}

/** Filters the library by hardiness zone and sun, the most common questions. */
export function plantsForZoneAndSun(
  library: readonly Plant[],
  zone: number,
  sun: "full" | "partial" | "shade",
): Plant[] {
  return library.filter(
    (plant) =>
      plant.usdaZones.min <= zone &&
      zone <= plant.usdaZones.max &&
      (plant.sun === sun || plant.sun === "partial" || sun === "partial"),
  );
}
