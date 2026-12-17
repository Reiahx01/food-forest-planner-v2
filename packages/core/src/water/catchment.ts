/**
 * Rainwater catchment math and digging guardrails.
 * The constant 0.623 is gallons per square foot per inch of rain.
 */

export const GALLONS_PER_SQFT_PER_INCH = 0.623;

/** Slopes steeper than this should not get swales; water moves too fast. */
export const MAX_SWALE_SLOPE_PERCENT = 15;

/** Keep infiltration at least this far from a building's foundation. */
export const MIN_DISTANCE_FROM_FOUNDATION_FT = 10;

/** Safety messages every earthworks suggestion list must include. */
export const DIG_SAFETY_NOTES: readonly string[] = [
  "Call 811 before you dig so underground lines get marked. It is free.",
  "Check local building code and HOA rules before changing how water moves on your land.",
];

/** Runoff from a roof, in gallons. */
export function roofCatchmentGallons(
  roofSquareFeet: number,
  rainInches: number,
): number {
  if (!Number.isFinite(roofSquareFeet) || roofSquareFeet <= 0) {
    throw new RangeError(
      `roofSquareFeet must be a positive number, got ${roofSquareFeet}.`,
    );
  }
  if (!Number.isFinite(rainInches) || rainInches < 0) {
    throw new RangeError(`rainInches must be zero or more, got ${rainInches}.`);
  }
  return Math.round(
    roofSquareFeet * rainInches * GALLONS_PER_SQFT_PER_INCH,
  );
}

export interface SwaleCheck {
  allowed: boolean;
  /** Plain-language reason shown next to the verdict. */
  reason: string;
}

/** Guardrail: swales are unsafe and ineffective on steep slopes. */
export function swaleSlopeCheck(slopePercent: number): SwaleCheck {
  if (slopePercent > MAX_SWALE_SLOPE_PERCENT) {
    return {
      allowed: false,
      reason: `Your slope is about ${slopePercent}%, which is steeper than ${MAX_SWALE_SLOPE_PERCENT}%. Swales can wash out there. Use contour plantings or terraces instead, and ask a professional.`,
    };
  }
  return {
    allowed: true,
    reason: `Your slope is about ${slopePercent}%, which is gentle enough for a swale on contour.`,
  };
}
