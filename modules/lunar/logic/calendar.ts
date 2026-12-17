import {
  moonCalendar,
  type MoonDay,
} from "../../../packages/core/src/lunar/moon.ts";

export const WEEKDAYS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

/**
 * Traditional moon-planting guidance. This is folklore, presented as folklore;
 * the UI always labels it as tradition, never as science.
 */
export const TRADITIONAL_GUIDANCE: Record<string, string> = {
  "New moon": "Tradition says: sow leafy and above-ground crops.",
  "First quarter": "Tradition says: sow crops grown for seeds and fruit.",
  "Full moon": "Tradition says: plant roots and perennials; harvest above-ground crops.",
  "Last quarter": "Tradition says: rest, prune, and tend compost.",
};

export function traditionNoteFor(phaseName: string): string | null {
  return TRADITIONAL_GUIDANCE[phaseName] ?? null;
}

/** Days of the month arranged into calendar weeks, with leading blanks. */
export function monthGrid(
  year: number,
  month0Based: number,
): ReadonlyArray<ReadonlyArray<MoonDay | null>> {
  const days = moonCalendar(year, month0Based);
  const firstWeekday = new Date(year, month0Based, 1).getDay();
  const cells: (MoonDay | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...days,
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (MoonDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

/** Phase names worth exporting to a calendar file. */
export const CALENDAR_PHASES = new Set([
  "New moon",
  "First quarter",
  "Full moon",
  "Last quarter",
]);

export function calendarEvents(year: number, month0Based: number) {
  return moonCalendar(year, month0Based)
    .map((day) => day.moon)
    .filter((moon) => CALENDAR_PHASES.has(moon.name))
    .map((moon) => ({ name: moon.name, phase0to1: moon.phase0to1 }));
}

/** ISO date (YYYY-MM-DD) helper for ICS output. */
export function isoDate(year: number, month0Based: number, day: number): string {
  const month = String(month0Based + 1).padStart(2, "0");
  const paddedDay = String(day).padStart(2, "0");
  return `${year}-${month}-${paddedDay}`;
}
