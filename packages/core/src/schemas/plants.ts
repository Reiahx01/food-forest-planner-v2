import { z } from "zod";

/** Jobs a plant can do in a guild. Used by plants, companions, succession. */
export const PLANT_FUNCTIONS = [
  "nitrogen-fixer",
  "dynamic-accumulator",
  "pollinator",
  "pest-confuser",
  "groundcover",
] as const;

export const PlantSchema = z
  .object({
    id: z
      .string()
      .min(1)
      .describe("Stable id shared across modules and the companion graph."),
    commonName: z.string().describe("Everyday name shown in the interface."),
    scientificName: z
      .string()
      .describe("Latin name, so two plants with the same common name stay apart."),
    functions: z
      .array(z.enum(PLANT_FUNCTIONS))
      .min(1)
      .describe("Guild jobs this plant performs, such as nitrogen-fixer."),
    matureSize: z
      .object({
        heightFeet: z
          .number()
          .positive()
          .describe("Height the plant reaches at maturity, in feet."),
        spreadFeet: z
          .number()
          .positive()
          .describe("Width of the plant at maturity, in feet."),
      })
      .describe("Mature size used for spacing and the succession timeline."),
    sun: z
      .enum(["full", "partial", "shade"])
      .describe("Amount of direct sun the plant wants."),
    water: z
      .enum(["low", "medium", "high"])
      .describe("How much water the plant needs once established."),
    usdaZones: z
      .object({
        min: z
          .number()
          .int()
          .min(1)
          .max(13)
          .describe("Coldest USDA hardiness zone the plant handles."),
        max: z
          .number()
          .int()
          .min(1)
          .max(13)
          .describe("Warmest USDA hardiness zone the plant handles."),
      })
      .describe("USDA hardiness zone range the plant survives."),
    edibleParts: z
      .array(z.string())
      .describe("Parts people can eat, or an empty list if none."),
    toxicToPets: z
      .boolean()
      .describe("True when any part of the plant can harm pets."),
    toxicToChildren: z
      .boolean()
      .describe("True when any part of the plant can harm children."),
    wildlifeValue: z
      .enum(["low", "medium", "high"])
      .describe("How much food and shelter the plant gives wildlife."),
    sources: z
      .array(
        z.object({
          title: z.string().describe("Short label for the source."),
          url: z.string().url().describe("Link back to the source."),
        }),
      )
      .min(1)
      .describe("Where the record came from, so claims can be checked."),
    provenance: z
      .enum(["curated", "ai-researched"])
      .describe("Whether a person curated this record or AI research drafted it."),
  })
  .describe("A plant in the planner library.");

export type Plant = z.infer<typeof PlantSchema>;
