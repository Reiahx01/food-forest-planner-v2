/**
 * Module contract checks that run in CI (`pnpm check:modules`).
 *
 * Enforces the two-step module contract:
 *   1. Every module folder has README.mdx (docs are generated from it).
 *   2. apps/web/src/registry.ts lists exactly the modules that exist on disk.
 *      Removing a module is deleting its folder plus its registry line; if only
 *      one of the two happens, this script fails and says exactly that.
 *   3. Every schema exposed to the docs generator has a .describe() on every
 *      field, so generated reference tables never show blank cells.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const modulesDir = path.join(root, "modules");
const registryFile = path.join(root, "apps", "web", "src", "registry.ts");

const { documentedSchemas, listUndescribedSchemaFields } = await import(
  pathToFileURL(path.join(root, "packages", "core", "src", "index.ts")).href
);

const problems: string[] = [];

const moduleIds = readdirSync(modulesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .filter((id) => existsSync(path.join(modulesDir, id, "manifest.ts")));

if (moduleIds.length === 0) problems.push("No modules found under modules/.");

for (const id of moduleIds) {
  const dir = path.join(modulesDir, id);
  if (!existsSync(path.join(dir, "README.mdx"))) {
    problems.push(`modules/${id} is missing README.mdx (the module docs page).`);
  }
  if (!existsSync(path.join(dir, "ui", "page.tsx"))) {
    problems.push(`modules/${id} is missing ui/page.tsx (the module page the /modules/${id} route loads).`);
  }
  const manifestSource = readFileSync(path.join(dir, "manifest.ts"), "utf8");
  if (/["']\.\/ui\//.test(manifestSource)) {
    problems.push(
      `modules/${id}/manifest.ts imports its UI. Remove that import: the route loads ui/page.tsx by convention, and a UI import in a manifest ships the module's client code on every page.`,
    );
  }
}

const registryText = readFileSync(registryFile, "utf8");
// The registry stays in sync with disk through its manifest imports, one per
// module: `import { manifest as x } from "../../../modules/<id>/manifest.ts"`
// plus the matching identifier in the registry array.
const registeredIds = [
  ...registryText.matchAll(/modules\/([a-z-]+)\/manifest\.ts/g),
].map((m) => m[1] ?? "");

const disk = new Set(moduleIds);
const registered = new Set(registeredIds);
for (const id of disk) {
  if (!registered.has(id)) {
    problems.push(
      `modules/${id} exists on disk but is not listed in apps/web/src/registry.ts. Add its manifest import and one line to the registry array.`,
    );
  }
}
for (const id of registered) {
  if (!disk.has(id)) {
    problems.push(
      `registry.ts lists "${id}" but modules/${id} was deleted. Remove that module's import line and registry entry (that is the whole removal step).`,
    );
  }
}

for (const { name, schema } of documentedSchemas) {
  const missing = listUndescribedSchemaFields(schema);
  for (const field of missing) {
    problems.push(
      `Schema "${name}" field "${field}" has no .describe(). Every field needs one so generated docs can explain it.`,
    );
  }
}

if (problems.length > 0) {
  console.error(`Module contract checks failed (${problems.length}):`);
  for (const p of problems) console.error(` - ${p}`);
  process.exit(1);
}
console.log(
  `Module checks passed: ${moduleIds.length} modules registered and documented, all schema fields described.`,
);
