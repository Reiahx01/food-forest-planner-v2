import { describe, expect, it } from "vitest";
import { buildIcs, escapeIcsText, moonMonthIcs } from "./ics.ts";
import { TRADITIONAL_GUIDANCE, monthGrid, traditionNoteFor } from "./calendar.ts";

describe("lunar calendar logic", () => {
  it("pads weeks into a proper grid", () => {
    const grid = monthGrid(2026, 0); // January 2026 starts on a Thursday.
    expect(grid.length).toBeGreaterThanOrEqual(5);
    for (const week of grid) expect(week).toHaveLength(7);
    const flat = grid.flat();
    expect(flat.filter((cell) => cell === null).length).toBeLessThan(7);
    expect(flat[6]).not.toBeNull();
  });

  it("labels tradition notes as tradition only", () => {
    expect(traditionNoteFor("Full moon")?.toLowerCase()).toContain("tradition");
    expect(traditionNoteFor("Waxing crescent")).toBeNull();
    expect(Object.keys(TRADITIONAL_GUIDANCE).length).toBe(4);
  });
});

describe("lunar ICS export", () => {
  it("escapes special characters", () => {
    expect(escapeIcsText("a,b;c\nd")).toBe("a\\,b\\;c\\nd");
  });

  it("wraps events in a VCALENDAR", () => {
    const ics = buildIcs([{ date: "2026-06-21", title: "Full moon" }]);
    expect(ics.startsWith("BEGIN:VCALENDAR")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR")).toBe(true);
    expect(ics).toContain("DTSTART;VALUE=DATE:20260621");
  });

  it("exports the notable phases for a month", () => {
    const ics = moonMonthIcs(2026, 5);
    expect(ics).toContain("SUMMARY:Full moon");
    expect(ics).toContain("SUMMARY:New moon");
  });
});
