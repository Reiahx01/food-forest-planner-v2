import {
  validateRegistry,
  type ModuleManifest,
} from "../../../packages/core/src/modules-kit/index.ts";
import { manifest as companions } from "../../../modules/companions/manifest.ts";
import { manifest as earthworks } from "../../../modules/earthworks/manifest.ts";
import { manifest as lunar } from "../../../modules/lunar/manifest.ts";
import { manifest as plants } from "../../../modules/plants/manifest.ts";
import { manifest as siteMap } from "../../../modules/site-map/manifest.ts";
import { manifest as succession } from "../../../modules/succession/manifest.ts";

/**
 * The whole module system in one file. Navigation and routes are generated
 * from this list, and module UIs are lazy-loaded through each manifest.
 *
 * Removing a module is exactly two steps:
 *   1. delete its folder under modules/;
 *   2. delete its import line and entry here.
 * `pnpm check:modules` and the registry tests both fail if only one step
 * happens, and `validateRegistry()` checks dependsOn edges at build/test time.
 */
export const registry: ModuleManifest[] = [
  siteMap,
  plants,
  companions,
  succession,
  earthworks,
  lunar,
];

const check = validateRegistry(registry);
if (!check.ok) {
  throw new Error(`Module registry is invalid:\n${check.errors.join("\n")}`);
}

/** Registry sorted for navigation and route generation. */
export function orderedRegistry(): ModuleManifest[] {
  return [...registry].sort((a, b) => a.nav.order - b.nav.order);
}

export function getModule(id: string): ModuleManifest | undefined {
  return registry.find((manifest) => manifest.id === id);
}

/** Decorative nav icons; labels always come from the manifest title. */
export const NAV_ICONS: Record<string, string> = {
  map: "\u{1F5FA}",
  leaf: "\u{1F33F}",
  link: "\u{1F91D}",
  tree: "\u{1F333}",
  water: "\u{1F4A7}",
  moon: "\u{1F319}",
};
