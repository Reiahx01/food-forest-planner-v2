import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  documentedSchemas,
  listUndescribedSchemaFields,
} from "../schemas/index.ts";

describe("schema documentation contract", () => {
  it("keeps every documented schema fully described", () => {
    expect(documentedSchemas.length).toBeGreaterThan(0);
    for (const { name, schema } of documentedSchemas) {
      expect(
        listUndescribedSchemaFields(schema),
        `${name} has undescribed fields`,
      ).toEqual([]);
    }
  });

  it("flags schemas with undescribed fields", () => {
    const bad = z.object({
      described: z.string().describe("fine"),
      missing: z.string(),
      nested: z.object({ alsoMissing: z.number() }),
    });
    expect(listUndescribedSchemaFields(bad)).toEqual([
      "missing",
      "nested.alsoMissing",
    ]);
  });
});
