/**
 * Docs generator. Everything in src/generated is derived from code:
 * - feature list from module manifests,
 * - module guides from each module's README.mdx,
 * - reference tables from the Zod schemas the manifests and core expose,
 *   converted with zod-to-json-schema so descriptions stay single-sourced.
 *
 * TypeDoc output (public/api) is produced separately by `pnpm api`.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { zodToJsonSchema } from "zod-to-json-schema";
import {
  documentedSchemas,
  type ModuleManifest,
} from "../../../packages/core/src/index.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const generatedDir = path.join(here, "..", "src", "generated");

const moduleIds = ["site-map", "plants", "companions", "succession", "earthworks", "lunar"];

interface JsonSchemaNode {
  type?: string;
  description?: string;
  enum?: string[];
  items?: JsonSchemaNode;
  properties?: Record<string, JsonSchemaNode>;
  anyOf?: JsonSchemaNode[];
  required?: string[];
}

function typeLabel(node: JsonSchemaNode): string {
  if (node.enum) return node.enum.join(" | ");
  if (node.anyOf) return node.anyOf.map(typeLabel).join(" | ");
  if (node.type === "array") {
    return node.items ? `${typeLabel(node.items)}[]` : "list";
  }
  return node.type ?? "object";
}

function rowsFor(
  node: JsonSchemaNode,
  prefix: string,
  out: Array<{ field: string; type: string; description: string }>,
): void {
  for (const [key, child] of Object.entries(node.properties ?? {})) {
    const field = prefix ? `${prefix}.${key}` : key;
    out.push({
      field,
      type: typeLabel(child),
      description: child.description ?? "",
    });
    if (child.properties) rowsFor(child, field, out);
    if (child.items?.properties) rowsFor(child.items, `${field}[]`, out);
  }
}

async function loadManifests(): Promise<ModuleManifest[]> {
  const manifests: ModuleManifest[] = [];
  for (const id of moduleIds) {
    const url = pathToFileURL(path.join(root, "modules", id, "manifest.ts")).href;
    const mod = (await import(url)) as { manifest: ModuleManifest };
    manifests.push(mod.manifest);
  }
  return manifests.sort((a, b) => a.nav.order - b.nav.order);
}

function firstParagraph(markdown: string): string {
  for (const block of markdown.split(/\n\s*\n/)) {
    const trimmed = block.trim();
    if (trimmed.startsWith("#")) continue;
    if (trimmed.length > 0) return trimmed.replace(/\s+/g, " ");
  }
  return "";
}

async function main(): Promise<void> {
  const manifests = await loadManifests();

  const features = manifests.map((manifest) => ({
    id: manifest.id,
    title: manifest.title,
    href: manifest.nav.href,
    order: manifest.nav.order,
    dependsOn: manifest.dependsOn ?? [],
    schemaNames: Object.keys(manifest.schemas ?? {}),
    blurb: firstParagraph(
      readFileSync(path.join(root, "modules", manifest.id, "README.mdx"), "utf8"),
    ),
  }));

  const guides: Record<string, { title: string; body: string }> = {};
  for (const manifest of manifests) {
    const body = readFileSync(
      path.join(root, "modules", manifest.id, "README.mdx"),
      "utf8",
    );
    guides[manifest.id] = { title: manifest.title, body };
  }

  const referenceLines: string[] = [
    "# Data reference",
    "",
    "Every table below is generated from the Zod schemas in `@ffp/core`. Field notes come from `.describe()`, which CI enforces on every field.",
  ];
  for (const { name, schema } of documentedSchemas) {
    referenceLines.push("", `## ${name}`, "", "| Field | Type | Notes |", "| --- | --- | --- |");
    const json = zodToJsonSchema(schema, name) as {
      definitions?: Record<string, JsonSchemaNode>;
      [key: string]: unknown;
    };
    const def =
      json.definitions?.[name] ??
      (json as unknown as { properties?: Record<string, JsonSchemaNode> }).properties
        ? (json as unknown as JsonSchemaNode)
        : (json.definitions?.[`${name}Input`] as JsonSchemaNode | undefined);
    const rows: Array<{ field: string; type: string; description: string }> = [];
    if (def?.properties) rowsFor(def, "", rows);
    for (const row of rows) {
      referenceLines.push(
        `| \`${row.field}\` | ${row.type} | ${row.description.replaceAll("|", "\\|")} |`,
      );
    }
    if (rows.length === 0) {
      referenceLines.push("_No fields exported for this schema._");
    }
  }

  mkdirSync(generatedDir, { recursive: true });
  writeFileSync(
    path.join(generatedDir, "features.ts"),
    [
      "export interface Feature {",
      "  id: string;",
      "  title: string;",
      "  href: string;",
      "  order: number;",
      "  dependsOn: string[];",
      "  schemaNames: string[];",
      "  blurb: string;",
      "}",
      `export const features: Feature[] = ${JSON.stringify(features, null, 2)};`,
      "",
    ].join("\n"),
  );
  writeFileSync(
    path.join(generatedDir, "guides.ts"),
    [
      "export interface Guide { title: string; body: string }",
      `export const guides: Record<string, Guide> = ${JSON.stringify(guides, null, 2)};`,
      "",
    ].join("\n"),
  );
  writeFileSync(
    path.join(generatedDir, "reference.ts"),
    [
      "export interface Reference { body: string }",
      `export const reference: Reference = ${JSON.stringify(
        { body: referenceLines.join("\n") },
        null,
        2,
      )};`,
      "",
    ].join("\n"),
  );
  console.log(
    `Docs generated: ${features.length} features, ${Object.keys(guides).length} guides, ${documentedSchemas.length} schema references.`,
  );
}

void main();
