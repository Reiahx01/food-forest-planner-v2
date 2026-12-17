export interface Point {
  xFeet: number;
  yFeet: number;
}

/** Distance between two points recorded in feet. */
export function distanceFeet(a: Point, b: Point): number {
  return Math.hypot(a.xFeet - b.xFeet, a.yFeet - b.yFeet);
}

export interface CanopyInputs {
  /** Radius the canopy reaches at full maturity, in feet. */
  matureRadiusFeet: number;
  /** Years until the plant is considered mature. */
  yearsToMaturity: number;
  /** Design year to evaluate (1, 3, 5, 10, 20 in the timeline). */
  year: number;
}

function assertPositive(name: string, value: number): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive number, got ${value}.`);
  }
}

/**
 * Simple logistic growth curve for canopy radius. Small in year one, roughly
 * half of mature spread at half of yearsToMaturity, and pinned to the full
 * mature radius once the plant is well past maturity. Good enough for spacing
 * previews; replace with species curves later.
 */
export function canopyRadiusAtYear(inputs: CanopyInputs): number {
  assertPositive("matureRadiusFeet", inputs.matureRadiusFeet);
  assertPositive("yearsToMaturity", inputs.yearsToMaturity);
  if (!Number.isFinite(inputs.year)) {
    throw new RangeError(`year must be a finite number, got ${inputs.year}.`);
  }
  if (inputs.year <= 0) return 0;
  if (inputs.year >= inputs.yearsToMaturity * 2) {
    return Math.round(inputs.matureRadiusFeet * 10) / 10;
  }
  const midpoint = inputs.yearsToMaturity / 2;
  const steepness = 0.55;
  const fraction = 1 / (1 + Math.exp(-steepness * (inputs.year - midpoint)));
  const radius = inputs.matureRadiusFeet * Math.min(fraction, 1);
  return Math.round(radius * 10) / 10;
}
