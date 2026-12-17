import { describe, expect, it } from "vitest";
import { colorTokens, contrastRatio, textPairs } from "./index.ts";

describe("WCAG 2.2 AA token pairs", () => {
  it("meets 4.5:1 for every designated text/background pair", () => {
    for (const pair of textPairs) {
      const ratio = contrastRatio(pair.fg, pair.bg);
      expect(
        ratio,
        `${pair.name}: ${pair.fg} on ${pair.bg} scored ${ratio}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keeps gold decorative-only: gold text on parchment stays below AA", () => {
    // This pins the intent: nobody can quietly start setting body copy in gold.
    expect(contrastRatio("gold", "parchment")).toBeLessThan(4.5);
    expect(colorTokens.gold).toBe("#C9A227");
  });
});
