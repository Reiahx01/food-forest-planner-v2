import { z } from "zod";

export const MapPointSchema = z
  .object({
    xFeet: z.number().describe("Position east of the map origin, in feet."),
    yFeet: z.number().describe("Position south of the map origin, in feet."),
  })
  .describe("A point on the site map, stored in feet.");

/**
 * Round markers. `tree`, `shrub`, `bed`, `path` and `water` are things you
 * plan to add; `existing-tree`, `downspout` and `utility` record what is
 * already on the site.
 */
export const MAP_OBJECT_KINDS = [
  "tree",
  "shrub",
  "bed",
  "path",
  "water",
  "existing-tree",
  "downspout",
  "utility",
] as const;

export const MapObjectSchema = z
  .object({
    id: z.string().max(40).describe("Stable id of the drawn object."),
    kind: z
      .enum(MAP_OBJECT_KINDS)
      .describe(
        "What the object represents: a planned tree, shrub, bed, path or water feature, or an existing tree, downspout or buried utility.",
      ),
    label: z.string().max(80).describe("Name shown in the list and on the canvas."),
    center: MapPointSchema.describe("Center of the object."),
    radiusFeet: z
      .number()
      .positive()
      .max(200)
      .describe("Radius of the object in feet; used for spacing checks."),
  })
  .describe("One object placed on the site map.");

/** Outline kinds. Fences and paths are open lines; the rest are closed areas. */
export const MAP_SHAPE_KINDS = [
  "house",
  "driveway",
  "patio",
  "bed",
  "fence",
  "path",
] as const;

/** Outline kinds drawn as open lines rather than closed areas. */
export const OPEN_MAP_SHAPE_KINDS: ReadonlyArray<(typeof MAP_SHAPE_KINDS)[number]> = [
  "fence",
  "path",
];

export const MapShapeSchema = z
  .object({
    id: z.string().max(40).describe("Stable id of the traced outline."),
    kind: z
      .enum(MAP_SHAPE_KINDS)
      .describe(
        "What the outline traces: the house, a driveway, patio or garden bed (closed areas), or a fence or path (open lines).",
      ),
    label: z.string().max(80).describe("Name shown in the list and on the canvas."),
    points: z
      .array(MapPointSchema)
      .min(2)
      .max(200)
      .describe(
        "Corners in drawing order, in feet. Areas close back to the first corner; fences and paths stay open.",
      ),
    heightFeet: z
      .number()
      .positive()
      .max(200)
      .describe("Height in feet, used to work out shade. Set for the house.")
      .optional(),
  })
  .refine(
    (shape) => OPEN_MAP_SHAPE_KINDS.includes(shape.kind) || shape.points.length >= 3,
    { message: "Closed outlines need at least three corners.", path: ["points"] },
  )
  .describe("One outline traced on the site map, such as the house footprint.");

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
    objects: z
      .array(MapObjectSchema)
      .max(500)
      .describe("Round objects placed on the map."),
    shapes: z
      .array(MapShapeSchema)
      .max(200)
      .describe("Outlines traced on the map: house, hardscape, beds, fences and paths.")
      .default([]),
    northDegrees: z
      .number()
      .min(0)
      .lt(360)
      .describe(
        "Direction of true north, in degrees clockwise from the top of the photo. 0 means north is straight up.",
      )
      .default(0),
  })
  .describe("A saved site map plan; all geometry is stored in feet.");

/**
 * What the server stores between visits. Same as a plan, except the scale can
 * be missing: right after a new photo is uploaded, nothing is calibrated yet.
 */
export const StoredMapPlanSchema = MapPlanSchema.extend({
  calibration: MapCalibrationSchema.optional(),
}).describe("A site map plan as stored on the server; the scale may not be set yet.");

export type MapPoint = z.infer<typeof MapPointSchema>;
export type MapObject = z.infer<typeof MapObjectSchema>;
export type MapObjectKind = (typeof MAP_OBJECT_KINDS)[number];
export type MapShape = z.infer<typeof MapShapeSchema>;
export type MapShapeKind = (typeof MAP_SHAPE_KINDS)[number];
export type MapCalibration = z.infer<typeof MapCalibrationSchema>;
export type MapPlan = z.infer<typeof MapPlanSchema>;
export type StoredMapPlan = z.infer<typeof StoredMapPlanSchema>;
