import type { z } from "zod";
import { CompanionEdgeSchema, CompanionGraphSchema } from "./companions.ts";
import { LocationSchema } from "./location.ts";
import { MapObjectSchema, MapPlanSchema, MapShapeSchema } from "./map.ts";
import { PlantSchema } from "./plants.ts";

export * from "./companions.ts";
export * from "./location.ts";
export * from "./map.ts";
export * from "./plants.ts";

/**
 * Every schema the docs reference tables are generated from. CI fails when a
 * field anywhere in this list lacks .describe().
 */
export const documentedSchemas: ReadonlyArray<{
  name: string;
  schema: z.ZodTypeAny;
}> = [
  { name: "Plant", schema: PlantSchema },
  { name: "CompanionEdge", schema: CompanionEdgeSchema },
  { name: "CompanionGraph", schema: CompanionGraphSchema },
  { name: "MapObject", schema: MapObjectSchema },
  { name: "MapShape", schema: MapShapeSchema },
  { name: "MapPlan", schema: MapPlanSchema },
  { name: "Location", schema: LocationSchema },
];

type Def = { typeName?: string } & Record<string, unknown>;

function defOf(schema: unknown): Def | undefined {
  if (!schema || typeof schema !== "object") return undefined;
  return (schema as { _def?: Def })._def;
}

function innerOf(def: Def, keys: string[]): z.ZodTypeAny | undefined {
  for (const key of keys) {
    const value = def[key];
    if (value && typeof value === "object") return value as z.ZodTypeAny;
  }
  return undefined;
}

/**
 * Walks a Zod schema and returns the paths of leaves without descriptions.
 * Used by tests and scripts/check-modules.ts to keep generated docs complete.
 */
export function listUndescribedSchemaFields(
  schema: z.ZodTypeAny | undefined,
  path = "",
): string[] {
  const out: string[] = [];
  if (!schema || typeof schema !== "object") return out;
  const def = defOf(schema);
  if (!def || typeof def.typeName !== "string") return out;

  const described = typeof schema.description === "string";
  const walk = (next: unknown, nextPath: string): string[] =>
    listUndescribedSchemaFields(next as z.ZodTypeAny | undefined, nextPath);

  switch (def.typeName) {
    case "ZodObject": {
      // zod 3.25 keeps the shape behind a function on some object wrappers.
      const rawShape = def.shape;
      const shape = (
        typeof rawShape === "function" ? (rawShape as () => unknown)() : rawShape
      ) as Record<string, unknown> | undefined;
      for (const [key, value] of Object.entries(shape ?? {})) {
        out.push(...walk(value, path ? `${path}.${key}` : key));
      }
      return out;
    }
    case "ZodArray": {
      // The array's own .describe() covers its element type; descend only
      // when the element is an object whose fields still need checking.
      if (!described) out.push(path || "<root>");
      const element = def.element as z.ZodTypeAny | undefined;
      const elementDef = defOf(element);
      if (elementDef?.typeName === "ZodObject") {
        out.push(...walk(element, `${path}[]`));
      }
      return out;
    }
    case "ZodOptional":
    case "ZodNullable":
    case "ZodDefault":
      out.push(...walk(innerOf(def, ["innerType", "_def.innerType"]), path));
      return out;
    case "ZodEffects":
    case "ZodPipeline":
      out.push(...walk(innerOf(def, ["schema", "out", "in"]), path));
      return out;
    default:
      if (!described) out.push(path || "<root>");
      return out;
  }
}
