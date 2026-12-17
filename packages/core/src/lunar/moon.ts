import SunCalc from "suncalc";

export const MOON_PHASE_NAMES = [
  "New moon",
  "Waxing crescent",
  "First quarter",
  "Waxing gibbous",
  "Full moon",
  "Waning gibbous",
  "Last quarter",
  "Waning crescent",
] as const;

export interface MoonInfo {
  /** Phase in the 0..1 cycle, where 0.5 is full moon. */
  phase0to1: number;
  /** Plain-language phase name. */
  name: (typeof MOON_PHASE_NAMES)[number];
  /** Fraction of the moon disc lit, 0..1. */
  illumination: number;
}

/** Moon phase computed locally with suncalc; no network calls. */
export function moonInfo(date: Date): MoonInfo {
  const illumination = SunCalc.getMoonIllumination(date);
  const phase = ((illumination.phase % 1) + 1) % 1;
  const nameIndex = Math.round(phase * 8) % 8;
  return {
    phase0to1: Math.round(phase * 100) / 100,
    name: MOON_PHASE_NAMES[nameIndex] ?? "New moon",
    illumination: Math.round(illumination.fraction * 100) / 100,
  };
}

export interface MoonDay {
  /** Calendar day of month. */
  day: number;
  moon: MoonInfo;
}

/** One month of moon phases, day by day, for the calendar grid. */
export function moonCalendar(year: number, month0Based: number): MoonDay[] {
  const days = new Date(year, month0Based + 1, 0).getDate();
  const out: MoonDay[] = [];
  for (let day = 1; day <= days; day += 1) {
    out.push({ day, moon: moonInfo(new Date(year, month0Based, day, 12)) });
  }
  return out;
}
