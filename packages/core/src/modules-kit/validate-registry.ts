import type { ModuleManifest } from "./define-module.ts";

export interface RegistryCheck {
  ok: boolean;
  errors: string[];
}

/**
 * Validates a module registry the way build/test time should:
 * - ids and nav hrefs are unique and well formed,
 * - every dependsOn entry points at a registered module,
 * - dependencies form a directed acyclic graph.
 */
export function validateRegistry(
  registry: ModuleManifest[],
): RegistryCheck {
  const errors: string[] = [];
  const ids = new Set<string>();
  const hrefs = new Set<string>();

  for (const m of registry) {
    if (!m.id || !/^[a-z][a-z0-9-]*$/.test(m.id)) {
      errors.push(`Module id "${m.id}" must be kebab-case.`);
    }
    if (ids.has(m.id)) errors.push(`Duplicate module id "${m.id}".`);
    ids.add(m.id);
    if (!m.nav?.href?.startsWith("/modules/")) {
      errors.push(`Module "${m.id}" nav href must start with "/modules/".`);
    }
    if (hrefs.has(m.nav?.href ?? "")) {
      errors.push(`Duplicate nav href "${m.nav?.href}".`);
    }
    hrefs.add(m.nav?.href ?? "");
    if (!Number.isFinite(m.nav?.order)) {
      errors.push(`Module "${m.id}" needs a numeric nav order.`);
    }
  }

  for (const m of registry) {
    for (const dep of m.dependsOn ?? []) {
      if (!ids.has(dep)) {
        errors.push(
          `Module "${m.id}" depends on "${dep}", which is not registered. ` +
            `If you removed "${dep}", also remove "${m.id}" (or drop it from dependsOn).`,
        );
      }
    }
  }

  // Cycle detection over dependsOn edges.
  const state = new Map<string, "visiting" | "done">();
  const visit = (id: string, stack: string[]): boolean => {
    if (state.get(id) === "done") return true;
    if (state.get(id) === "visiting") {
      errors.push(`Circular module dependency: ${[...stack, id].join(" -> ")}.`);
      return false;
    }
    state.set(id, "visiting");
    const manifest = registry.find((m) => m.id === id);
    for (const dep of manifest?.dependsOn ?? []) {
      if (!ids.has(dep)) continue;
      visit(dep, [...stack, id]);
    }
    state.set(id, "done");
    return true;
  };
  for (const m of registry) visit(m.id, []);

  return { ok: errors.length === 0, errors };
}

/**
 * Simulates the documented removal step: drop one module plus anything that
 * (transitively) depends on it. Used by tests to prove that deleting a folder
 * and its registry line still leaves a buildable, valid registry.
 */
export function registryWithout(
  registry: ModuleManifest[],
  removedId: string,
): ModuleManifest[] {
  const removed = new Set([removedId]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const m of registry) {
      if (removed.has(m.id)) continue;
      if ((m.dependsOn ?? []).some((d) => removed.has(d))) {
        removed.add(m.id);
        grew = true;
      }
    }
  }
  return registry.filter((m) => !removed.has(m.id));
}
