import { describe, expect, it } from "vitest";
import { moonCalendar, moonInfo } from "./moon.ts";

describe("moonInfo", () => {
  it("reports a full moon for a known full-moon date", () => {
    // 2024-04-23 23:49 UTC was a full moon.
    const info = moonInfo(new Date("2024-04-23T23:49:00Z"));
    expect(info.name).toBe("Full moon");
    expect(info.illumination).toBeGreaterThan(0.95);
    expect(info.phase0to1).toBeGreaterThan(0.45);
    expect(info.phase0to1).toBeLessThan(0.55);
  });

  it("keeps phase and illumination in range", () => {
    for (const day of [1, 7, 14, 21, 28]) {
      const info = moonInfo(new Date(2026, 5, day, 12));
      expect(info.phase0to1).toBeGreaterThanOrEqual(0);
      expect(info.phase0to1).toBeLessThanOrEqual(1);
      expect(info.illumination).toBeGreaterThanOrEqual(0);
      expect(info.illumination).toBeLessThanOrEqual(1);
    }
  });
});

describe("moonCalendar", () => {
  it("returns one entry per calendar day", () => {
    const days = moonCalendar(2026, 1); // February 2026 has 28 days.
    expect(days).toHaveLength(28);
    expect(days[0]?.day).toBe(1);
    expect(days[27]?.day).toBe(28);
  });
});
