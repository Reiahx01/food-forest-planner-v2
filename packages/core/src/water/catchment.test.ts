import { describe, expect, it } from "vitest";
import { roofCatchmentGallons, swaleSlopeCheck, DIG_SAFETY_NOTES } from "./catchment.ts";

describe("roofCatchmentGallons", () => {
  it("multiplies square feet by inches by 0.623", () => {
    expect(roofCatchmentGallons(1000, 1)).toBe(623);
    expect(roofCatchmentGallons(500, 2)).toBe(623);
    expect(roofCatchmentGallons(200, 0)).toBe(0);
  });

  it("rejects invalid inputs", () => {
    expect(() => roofCatchmentGallons(-1, 1)).toThrow(RangeError);
    expect(() => roofCatchmentGallons(100, Number.NaN)).toThrow(RangeError);
  });
});

describe("swaleSlopeCheck", () => {
  it("blocks steep slopes with a plain-language reason", () => {
    const steep = swaleSlopeCheck(20);
    expect(steep.allowed).toBe(false);
    expect(steep.reason.length).toBeGreaterThan(0);
  });

  it("allows gentle slopes", () => {
    expect(swaleSlopeCheck(5).allowed).toBe(true);
  });

  it("always ships dig safety notes", () => {
    expect(DIG_SAFETY_NOTES.some((n) => n.includes("811"))).toBe(true);
  });
});
