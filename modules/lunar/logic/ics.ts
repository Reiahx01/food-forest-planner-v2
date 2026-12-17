import { moonCalendar } from "../../../packages/core/src/lunar/moon.ts";
import { CALENDAR_PHASES, isoDate } from "./calendar.ts";

export interface CalendarEventInput {
  date: string; // YYYY-MM-DD
  title: string;
}

/** Escapes text values the way RFC 5545 requires. */
export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/**
 * Minimal, valid-ish ICS builder for the scaffold. It emits all-day events.
 * TODO: add full RFC 5545 folding, timezones, and method/organizer fields
 * before shipping calendar invites beyond simple exports.
 */
export function buildIcs(
  events: readonly CalendarEventInput[],
  stampYmd = "20260101T000000Z",
): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Food Forest Planner//Lunar Module//EN",
    "CALSCALE:GREGORIAN",
  ];
  for (const event of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${event.date}-${escapeIcsText(event.title)}@food-forest-planner`,
      `DTSTAMP:${stampYmd}`,
      `DTSTART;VALUE=DATE:${event.date.replaceAll("-", "")}`,
      `SUMMARY:${escapeIcsText(event.title)}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

/** ICS export for one month of notable moon phases. */
export function moonMonthIcs(year: number, month0Based: number): string {
  const events = moonCalendar(year, month0Based)
    .filter((day) => CALENDAR_PHASES.has(day.moon.name))
    .map((day) => ({
      date: isoDate(year, month0Based, day.day),
      title: `${day.moon.name} (traditional gardening calendar)`,
    }));
  return buildIcs(events);
}
