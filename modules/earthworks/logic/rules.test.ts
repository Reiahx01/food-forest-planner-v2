import { describe, expect, it } from "vitest";
import { readSiteContext, suggestions } from "./rules.ts";

describe("earthworks rule engine", () => {
  it("reads form fields and falls back safely", () => {
    const context = readSiteContext({ roof: "800", rain: "2", slope: "-9", distance: "abc" });
    expect(context.roofSquareFeet).toBe(800);
    expect(context.rainInches).toBe(2);
    expect(context.slopePercent).toBe(8); // invalid input falls back to the default
    expect(context.distanceToFoundationFeet).toBe(20);
  });

  it("gives every suggestion a reason", () => {
    for (const list of [
      suggestions(readSiteContext({})),
      suggestions({ roofSquareFeet: 1000, rainInches: 2, slopePercent: 30, distanceToFoundationFeet: 4 }),
    ]) {
      expect(list.length).toBeGreaterThan(0);
      for (const s of list) expect(s.reason.length).toBeGreaterThan(10);
    }
  });

  it("blocks swales on steep slopes", () => {
    const steep = suggestions({ roofSquareFeet: 900, rainInches: 1, slopePercent: 25, distanceToFoundationFeet: 30 });
    const swale = steep.find((s) => s.title.toLowerCase().includes("swale"));
    expect(swale?.guardrail).toBe(true);
  });

  it("always ends with the 811 and local-code guardrails", () => {
    const list = suggestions(readSiteContext({}));
    const guardrails = list.filter((s) => s.guardrail);
    expect(guardrails.some((s) => s.reason.includes("811"))).toBe(true);
    expect(guardrails.some((s) => s.reason.toLowerCase().includes("code"))).toBe(true);
  });
});
