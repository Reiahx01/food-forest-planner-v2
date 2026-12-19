import { Card, Glossary } from "../../../packages/ui/src/index.ts";
import { requireUser } from "../../../apps/web/src/lib/auth.ts";
import { uploadMapImage } from "../../../apps/web/src/lib/site-map-actions.ts";
import { loadPlan } from "../../../apps/web/src/lib/site-map-store.ts";
import { MapCanvas } from "./MapCanvas.tsx";
import styles from "./map.module.css";

export interface ModulePageProps {
  searchParams?: Record<string, string | string[] | undefined>;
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

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

export default async function SiteMapPage({
  searchParams,
}: ModulePageProps) {
  const user = await requireUser();
  const plan = await loadPlan(user.id);
  const ok = first(searchParams?.ok);
  const errorKey = first(searchParams?.error);
  const keptCount = plan ? plan.shapes.length + plan.objects.length : 0;

  let okMessage: string | null = null;
  if (ok === "replaced" && keptCount > 0) {
    okMessage = `New photo saved. We kept your ${plural(plan?.shapes.length ?? 0, "outline", "outlines")} and ${plural(plan?.objects.length ?? 0, "object", "objects")}. Set the scale again, then nudge anything that no longer lines up.`;
  } else if (ok) {
    okMessage = "Photo saved. Set the scale below to start drawing.";
  }

  return (
    <>
      <Card title={plan ? "Replace your site photo" : "Add your site photo"}>
        <p>
          Upload a photo, plat, sketch or satellite screenshot of your land. We
          accept JPEG, PNG, and WebP up to 8 MB. We check the file contents, not
          just its label, convert it to a clean JPEG, and remove hidden location
          data before saving it.
        </p>
        {plan ? (
          <p>
            Uploading a new photo keeps everything you have drawn. You will set
            the scale again on the new photo.
          </p>
        ) : null}
        {okMessage ? (
          <p className={styles.success} role="status">
            {okMessage}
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
          <button type="submit">{plan ? "Replace photo" : "Upload image"}</button>
        </form>
      </Card>

      {plan ? (
        <Card title="Trace your house and yard">
          <p>
            Set the scale first: click two points you know the distance between,
            such as the ends of a fence, and type that distance in feet. Then
            trace outlines such as the house footprint and driveway, place
            markers for trees, downspouts and buried utilities, and point the
            north arrow the right way. Everything is stored in feet, and every
            step also works from the keyboard with the tables below the map.
          </p>
          <MapCanvas
            imageFileName={plan.imageFileName}
            imageUrl={`/api/uploads/${plan.imageFileName}`}
            imagePx={plan.imagePx}
            initialCalibration={plan.calibration ?? null}
            initialObjects={plan.objects}
            initialShapes={plan.shapes}
            initialNorthDegrees={plan.northDegrees}
          />
        </Card>
      ) : (
        <Card title="Trace your house and yard">
          <p>Upload a site image to unlock the drawing canvas.</p>
        </Card>
      )}

      <Glossary />
    </>
  );
}
