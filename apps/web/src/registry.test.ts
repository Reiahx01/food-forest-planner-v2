import { describe, expect, it } from "vitest";
import {
  registryWithout,
  validateRegistry,
} from "../../../packages/core/src/modules-kit/index.ts";
import { manifest as companions } from "../../../modules/companions/manifest.ts";
import { manifest as earthworks } from "../../../modules/earthworks/manifest.ts";
import { manifest as lunar } from "../../../modules/lunar/manifest.ts";
import { manifest as plants } from "../../../modules/plants/manifest.ts";
import { manifest as siteMap } from "../../../modules/site-map/manifest.ts";
import { manifest as succession } from "../../../modules/succession/manifest.ts";
import { NAV_ICONS, orderedRegistry } from "./registry.ts";

const allManifests = [
  siteMap,
  plants,
  companions,
  succession,
  earthworks,
  lunar,
];

describe("web registry", () => {
  it("lists every module manifest with navigation metadata", () => {
    expect(orderedRegistry()).toHaveLength(6);
    for (const manifest of orderedRegistry()) {
      expect(manifest.nav.href).toBe(`/modules/${manifest.id}`);
      expect(NAV_ICONS[manifest.nav.icon]).toBeTruthy();
    }
  });

  it("lazily exposes loaders without eagerly importing any module UI", () => {
    for (const manifest of allManifests) {
      expect(typeof manifest.load).toBe("function");
      expect(manifest.load.toString()).toContain("import");
    }
  });

  it("still builds with any single module removed (two-step removal)", () => {
    for (const target of allManifests.map((manifest) => manifest.id)) {
      const reduced = registryWithout(allManifests, target);
      const result = validateRegistry(reduced);
      expect(
        result.errors,
        `removing ${target}: ${result.errors.join("; ")}`,
      ).toEqual([]);
    }
  });

  it("fails validation when dependents are left behind after a removal", () => {
    const reduced = allManifests.filter(
      (manifest) => manifest.id !== "plants",
    );
    expect(validateRegistry(reduced).ok).toBe(false);
  });
});
