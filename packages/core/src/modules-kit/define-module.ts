/**
 * Module manifest types and defineModule().
 *
 * A module declares everything the app and the docs site need:
 * navigation placement, a lazy UI loader, its Zod schemas, its docs page,
 * and optional dependencies on other modules. Keeping this in @ffp/core
 * (pure TypeScript, no React, no I/O) lets tests and the docs generator
 * load manifests without pulling in the web app.
 */

/** Navigation placement for a module inside the web app. */
export interface ModuleNav {
  /** Route path, e.g. "/modules/plants". Must be unique. */
  href: string;
  /** Icon name shown next to the nav link (decorative only). */
  icon: string;
  /** Sort order in navigation; lower numbers come first. */
  order: number;
}

/**
 * Lazy UI loader. Returns a component as `default` so the web app can
 * code-split every module. Typed loosely here so core stays React-free.
 */
export type ModuleLoader = () => Promise<{ default: unknown }>;

/** Registered Zod schemas the docs site renders as reference tables. */
export type ModuleSchemas = Record<string, { _def: unknown }>;

export interface ModuleManifest {
  /** Stable module id, e.g. "plants". Must match the folder name. */
  id: string;
  /** Human-readable title used in nav, page headings, and docs. */
  title: string;
  nav: ModuleNav;
  load: ModuleLoader;
  schemas?: ModuleSchemas;
  /** Path to the module's README.mdx, relative to the manifest file. */
  docs: string;
  /** Ids of modules that must stay registered for this module to work. */
  dependsOn?: string[];
}

/** Identity helper that gives manifest literals full type checking. */
export function defineModule(manifest: ModuleManifest): ModuleManifest {
  return manifest;
}
