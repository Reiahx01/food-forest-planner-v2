import { readFile } from "node:fs/promises";
import path from "node:path";
import type { MapObject } from "../../../packages/core/src/schemas/map.ts";
import { Card, Glossary } from "../../../packages/ui/src/index.ts";
import { uploadMapImage } from "../../../apps/web/src/lib/site-map-actions.ts";
import { MapCanvas } from "./MapCanvas.tsx";
import styles from "./map.module.css";

export interface ModulePageProps {
  searchParams?: Record<string, string | string[] | undefined>;
}

interface MapMeta {
  fileName: string;
  width: number;
  height: number;
  objects: MapObject[];
}

async function readPlanMeta(): Promise<MapMeta | null> {
  try {
    const raw = await readFile(
      path.join(process.cwd(), ".data", "uploads", "plan-meta.json"),
      "utf8",
    );
    const parsed = JSON.parse(raw) as Partial<MapMeta>;
    if (
      typeof parsed.fileName === "string" &&
      typeof parsed.width === "number" &&
      typeof parsed.height === "number"
    ) {
      return {
        fileName: parsed.fileName,
        width: parsed.width,
        height: parsed.height,
        objects: Array.isArray(parsed.objects) ? parsed.objects : [],
      };
    }
    return null;
  } catch {
    return null;
  }
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const UPLOAD_ERRORS: Record<string, string> = {
  missing: "Choose an image file before uploading.",
  size: "That image is too large. Please keep uploads under 8 MB.",
  svg: "Please upload a photo instead of an SVG file. SVG files can hide scripts, so we do not accept them.",
  type: "We could not confirm that file is a real JPEG, PNG, or WebP image.",
  fields: "That upload did not match our form. Please try again.",
  decode: "That image could not be processed. Please try a standard photo file.",
};

export default async function SiteMapPage({
  searchParams,
}: ModulePageProps) {
  const meta = await readPlanMeta();
  const ok = first(searchParams?.ok);
  const errorKey = first(searchParams?.error);

  return (
    <>
      <Card title="Add your site photo">
        <p>
          Upload a photo or drawing of your land. We accept JPEG, PNG, and WebP
          up to 8 MB. We check the file contents, not just its label, convert it
          to a clean JPEG, and remove hidden location data before saving it.
        </p>
        {ok ? (
          <p className={styles.success} role="status">
            Upload saved. Calibrate the scale below to start placing plants.
          </p>
        ) : null}
        {errorKey ? (
          <p className={styles.error} role="alert">
            {UPLOAD_ERRORS[errorKey] ?? "Something went wrong with that upload."}
          </p>
        ) : null}
        <form action={uploadMapImage}>
          <label htmlFor="image">Image of your site</label>
          <input
            id="image"
            name="image"
            type="file"
            required
            accept="image/jpeg,image/png,image/webp"
          />
          <button type="submit">Upload image</button>
        </form>
      </Card>

      {meta ? (
        <Card title="Calibrate and place objects">
          <p>
            First draw the scale: click two points on the image that you know
            the distance between, then type that distance in feet. After that,
            click the map to place trees, shrubs, beds, paths, or water. All
            positions are stored in feet.
          </p>
          <MapCanvas
            imageFileName={meta.fileName}
            imageUrl={`/api/uploads/${meta.fileName}`}
            imagePx={{ width: meta.width, height: meta.height }}
            initialObjects={meta.objects}
          />
        </Card>
      ) : (
        <Card title="Calibrate and place objects">
          <p>Upload a site image to unlock the drawing canvas.</p>
        </Card>
      )}

      <Glossary />
    </>
  );
}
