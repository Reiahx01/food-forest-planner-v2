import { z } from "zod";

export const MapPointSchema = z
  .object({
    xFeet: z.number().describe("Position east of the map origin, in feet."),
    yFeet: z.number().describe("Position south of the map origin, in feet."),
  })
  .describe("A point on the site map, stored in feet.");

export const MapObjectSchema = z
  .object({
    id: z.string().describe("Stable id of the drawn object."),
    kind: z
      .enum(["tree", "shrub", "bed", "path", "water"])
      .describe("What the object represents on the map."),
    label: z.string().describe("Name shown in the list and on the canvas."),
    center: MapPointSchema.describe("Center of the object."),
    radiusFeet: z
      .number()
      .positive()
      .describe("Radius of the object in feet; used for spacing checks."),
  })
  .describe("One object placed on the site map.");

export const MapCalibrationSchema = z
  .object({
    aPx: MapPointSchema.describe("First endpoint of the scale line, in image pixels."),
    bPx: MapPointSchema.describe("Second endpoint of the scale line, in image pixels."),
    lengthFeet: z
      .number()
      .positive()
      .describe("Real-world length of the scale line, in feet."),
  })
  .describe("Two clicked points plus the known distance between them.");

export const MapPlanSchema = z
  .object({
    imageFileName: z
      .string()
      .describe("Re-encoded JPEG file name served from /api/uploads."),
    imagePx: z
      .object({
        width: z.number().positive().describe("Image width in pixels."),
        height: z.number().positive().describe("Image height in pixels."),
      })
      .describe("Pixel size of the stored map image."),
    calibration: MapCalibrationSchema,
    objects: z.array(MapObjectSchema).describe("Objects drawn on the map."),
  })
  .describe("A saved site map plan; all geometry is stored in feet.");

export type MapPoint = z.infer<typeof MapPointSchema>;
export type MapObject = z.infer<typeof MapObjectSchema>;
export type MapCalibration = z.infer<typeof MapCalibrationSchema>;
export type MapPlan = z.infer<typeof MapPlanSchema>;
