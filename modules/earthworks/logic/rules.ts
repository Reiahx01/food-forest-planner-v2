import {
  DIG_SAFETY_NOTES,
  MIN_DISTANCE_FROM_FOUNDATION_FT,
  MAX_SWALE_SLOPE_PERCENT,
  roofCatchmentGallons,
  swaleSlopeCheck,
} from "../../../packages/core/src/water/catchment.ts";

export interface SiteContext {
  roofSquareFeet: number;
  rainInches: number;
  slopePercent: number;
  /** Nearest distance water would pool from the building, in feet. */
  distanceToFoundationFeet: number;
}

export interface Suggestion {
  title: string;
  /** Every suggestion carries a plain-language reason. */
  reason: string;
  /** Guardrails render as safety notes, not suggestions. */
  guardrail: boolean;
}

function num(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

/** Parses the GET form fields into a validated context. */
export function readSiteContext(query: {
  roof?: string;
  rain?: string;
  slope?: string;
  distance?: string;
}): SiteContext {
  return {
    roofSquareFeet: num(query.roof, 1200),
    rainInches: num(query.rain, 1),
    slopePercent: num(query.slope, 8),
    distanceToFoundationFeet: num(query.distance, 20),
  };
}

/**
 * Rule-engine stub. Each rule states its reason; guardrails are appended last
 * and can never be dropped, because digging safety comes before design.
 */
export function suggestions(context: SiteContext): Suggestion[] {
  const out: Suggestion[] = [];
  const gallons = roofCatchmentGallons(
    context.roofSquareFeet,
    context.rainInches,
  );
  out.push({
    title: `Catch roof water: about ${gallons.toLocaleString("en-US")} gallons`,
    reason: `A ${context.roofSquareFeet.toLocaleString(
      "en-US",
    )} square foot roof sheds about ${gallons.toLocaleString(
      "en-US",
    )} gallons in a ${context.rainInches}-inch rain. Storing or soaking it in reduces watering later.`,
    guardrail: false,
  });

  const swale = swaleSlopeCheck(context.slopePercent);
  out.push({
    title: swale.allowed ? "A swale on contour may fit your slope" : "Skip swales on this slope",
    reason: `${swale.reason} Keep swales shallow and level, and overflow them safely downhill.`,
    guardrail: !swale.allowed,
  });

  if (context.distanceToFoundationFeet < MIN_DISTANCE_FROM_FOUNDATION_FT) {
    out.push({
      title: "Move standing water away from your foundation",
      reason: `Your plan puts water about ${context.distanceToFoundationFeet} feet from the building. Keep soaked ground at least ${MIN_DISTANCE_FROM_FOUNDATION_FT} feet away, and slope the outlet downhill from walls.`,
      guardrail: true,
    });
  } else {
    out.push({
      title: "Foundation check passed",
      reason: `Water stays ${context.distanceToFoundationFeet} feet from the building, which is at least the ${MIN_DISTANCE_FROM_FOUNDATION_FT} feet we require.`,
      guardrail: false,
    });
  }

  for (const note of DIG_SAFETY_NOTES) {
    out.push({ title: "Safety", reason: note, guardrail: true });
  }
  return out;
}

export const SLOPE_LIMIT_PERCENT = MAX_SWALE_SLOPE_PERCENT;
