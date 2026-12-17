import { z } from "zod";

/** How two plants interact inside a guild. */
export const COMPANION_EDGE_TYPES = [
  "helps",
  "inhibits",
  "attracts-beneficials",
  "shares-pests",
] as const;

/** How strong the evidence for a companion claim is. */
export const COMPANION_EVIDENCE = [
  "traditional",
  "observed",
  "studied",
] as const;

export const CompanionEdgeSchema = z
  .object({
    a: z
      .string()
      .describe("Plant id at one end of the companion relationship."),
    b: z
      .string()
      .describe("Plant id at the other end of the relationship."),
    type: z
      .enum(COMPANION_EDGE_TYPES)
      .describe("Kind of interaction, such as helps or inhibits."),
    evidence: z
      .enum(COMPANION_EVIDENCE)
      .describe("How well supported the claim is."),
    source: z
      .string()
      .describe("Where the claim came from, for example a book or study."),
  })
  .describe("One edge in the typed companion graph.");

export type CompanionEdge = z.infer<typeof CompanionEdgeSchema>;

export const CompanionGraphSchema = z
  .object({
    edges: z
      .array(CompanionEdgeSchema)
      .describe("All companion relationships between plants."),
  })
  .describe("The seed companion graph shipped with the app.");

export type CompanionGraph = z.infer<typeof CompanionGraphSchema>;
