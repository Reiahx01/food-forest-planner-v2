import { canopyRadiusAtYear } from "../../../packages/core/src/geometry/growth.ts";
import type { Plant } from "../../../packages/core/src/schemas/plants.ts";

/** Design years the timeline slider snaps to. */
export const TIMELINE_YEARS = [1, 3, 5, 10, 20] as const;
export type TimelineYear = (typeof TIMELINE_YEARS)[number];

export interface TimelineRow {
  plantId: string;
  label: string;
  matureRadiusFeet: number;
  yearsToMaturity: number;
  /** Canopy radius in feet for every timeline year. */
  radii: Record<TimelineYear, number>;
}

/** Plants big enough to matter on a canopy view. */
export function canopyCandidates(library: readonly Plant[]): Plant[] {
  return library.filter((plant) => plant.matureSize.spreadFeet >= 3);
}

/**
 * Deterministic maturity heuristic for the scaffold: taller plants take
 * longer. Replace with species-specific curves in @ffp/core later.
 */
export function yearsToMaturityFor(plant: Plant): number {
  return Math.max(5, Math.round(plant.matureSize.heightFeet * 2));
}

/** Builds one row per canopy plant with radii for every timeline year. */
export function buildTimeline(library: readonly Plant[]): TimelineRow[] {
  return canopyCandidates(library).map((plant) => {
    const matureRadiusFeet = plant.matureSize.spreadFeet / 2;
    const yearsToMaturity = yearsToMaturityFor(plant);
    const radii = {} as Record<TimelineYear, number>;
    for (const year of TIMELINE_YEARS) {
      radii[year] = canopyRadiusAtYear({
        matureRadiusFeet,
        yearsToMaturity,
        year,
      });
    }
    return {
      plantId: plant.id,
      label: plant.commonName,
      matureRadiusFeet,
      yearsToMaturity,
      radii,
    };
  });
}
