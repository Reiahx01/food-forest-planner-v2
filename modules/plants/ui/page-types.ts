import {
  FUNCTION_LABELS,
  plantsForZoneAndSun,
} from "../logic/plants.ts";
import type { Plant } from "../../../packages/core/src/schemas/plants.ts";

export type PlantFunction = Plant["functions"][number];

export { FUNCTION_LABELS, plantsForZoneAndSun };
