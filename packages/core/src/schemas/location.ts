import { z } from "zod";

/**
 * Location is deliberately coarse: a ZIP code or coordinates rounded to two
 * decimals (about one kilometer). Never store an exact street address.
 */
export const LocationSchema = z
  .object({
    zipCode: z
      .string()
      .regex(/^\d{5}$/)
      .describe("Five-digit US ZIP code, or omit when using coordinates."),
    latitudeRounded: z
      .number()
      .min(-90)
      .max(90)
      .describe("Latitude rounded to two decimals."),
    longitudeRounded: z
      .number()
      .min(-180)
      .max(180)
      .describe("Longitude rounded to two decimals."),
  })
  .partial()
  .refine(
    (value) =>
      typeof value.zipCode === "string" ||
      (typeof value.latitudeRounded === "number" &&
        typeof value.longitudeRounded === "number"),
    { message: "Provide either a ZIP code or rounded coordinates." },
  )
  .describe("Coarse site location used for climate lookups.");

export type Location = z.infer<typeof LocationSchema>;
