import { describe, expect, it } from "vitest";
import { defineModule } from "./define-module.ts";
import {
  registryWithout,
  validateRegistry,
} from "./validate-registry.ts";

const manifest = (
  id: string,
  deps: string[] = [],
  order = 10,
) =>
  defineModule({
    id,
    title: id,
    nav: { href: `/modules/${id}`, icon: id, order },
    load: async () => ({ default: null }),
    docs: "./README.mdx",
    dependsOn: deps,
  });

const registry = [
  manifest("site-map", [], 10),
  manifest("plants", [], 20),
  manifest("companions", ["plants"], 30),
  manifest("succession", ["plants"], 40),
  manifest("earthworks", [], 50),
  manifest("lunar", [], 60),
];

describe("registry validation", () => {
  it("accepts the seed registry", () => {
    expect(validateRegistry(registry).errors).toEqual([]);
  });

  it("rejects dangling dependsOn entries", () => {
    const result = validateRegistry([
      manifest("companions", ["plants"]),
      manifest("earthworks"),
    ]);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain('depends on "plants"');
  });

  it("rejects duplicate ids and hrefs", () => {
    const result = validateRegistry([
      manifest("plants"),
      manifest("plants", [], 30),
    ]);
    expect(result.ok).toBe(false);
  });

  it("rejects circular dependencies", () => {
    const result = validateRegistry([
      manifest("a", ["b"]),
      manifest("b", ["a"]),
    ]);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("Circular module dependency");
  });
});

describe("module removal stays two steps", () => {
  it("registry minus one module (and its dependents) is still valid", () => {
    for (const target of registry.map((m) => m.id)) {
      const reduced = registryWithout(registry, target);
      const result = validateRegistry(reduced);
      expect(
        result.errors,
        `removing ${target} left errors: ${result.errors.join("; ")}`,
      ).toEqual([]);
      expect(reduced.some((m) => m.id === target)).toBe(false);
    }
  });

  it("deleting a folder without removing dependents fails validation", () => {
    const halfRemoved = registry.filter((m) => m.id !== "plants");
    const result = validateRegistry(halfRemoved);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain('"plants"');
  });
});
