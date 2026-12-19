"use server";

import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { redirect } from "next/navigation";
import { MapPlanSchema } from "../../../../packages/core/src/schemas/map.ts";
import { requireUser } from "./auth.ts";
import { loadPlan, writePlan } from "./site-map-store.ts";

/**
 * Site-map server actions. Every write path in the app validates with Zod and
 * authorizes through requireUser() before touching storage. Uploads are
 * treated as untrusted bytes: size cap, magic-byte format check, SVG
 * rejection, and a sharp re-encode that also strips EXIF/GPS metadata.
 */

const UPLOADS_DIR = path.join(process.cwd(), ".data", "uploads");
/** Same rule the /api/uploads route serves by; only our own re-encoded names. */
const SAFE_UPLOAD_NAME =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$/;

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const ALLOWED_UPLOAD_FIELDS = new Set(["image"]);

function sniffImageType(bytes: Uint8Array): "jpeg" | "png" | "webp" | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return "png";
  }
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }
  return null;
}

function looksLikeSvg(bytes: Uint8Array, name: string, declaredType: string): boolean {
  const head = new TextDecoder("latin1").decode(bytes.slice(0, 4096)).toLowerCase();
  return (
    name.toLowerCase().endsWith(".svg") ||
    declaredType.toLowerCase().includes("svg") ||
    head.includes("<svg") ||
    head.includes("<?xml")
  );
}

export async function uploadMapImage(formData: FormData): Promise<void> {
  const user = await requireUser();

  const file = formData.get("image");
  if (!(file instanceof File)) {
    redirect("/modules/site-map?error=missing");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    redirect("/modules/site-map?error=size");
  }
  if (![...formData.keys()].every((key) => ALLOWED_UPLOAD_FIELDS.has(key))) {
    redirect("/modules/site-map?error=fields");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (looksLikeSvg(bytes, file.name, file.type)) {
    redirect("/modules/site-map?error=svg");
  }
  const sniffed = sniffImageType(bytes);
  if (!sniffed) {
    redirect("/modules/site-map?error=type");
  }

  const sharp = (await import("sharp")).default;
  let encoded!: Uint8Array;
  let width!: number;
  let height!: number;
  try {
    // Re-encode: rotation applied, quality capped. sharp drops EXIF/GPS
    // metadata unless withMetadata() is called, and we never call it.
    const result = await sharp(Buffer.from(bytes), { failOn: "error" })
      .rotate()
      .jpeg({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
    encoded = new Uint8Array(result.data);
    width = result.info.width;
    height = result.info.height;
  } catch {
    redirect("/modules/site-map?error=decode");
  }
  if (encoded.byteLength > MAX_UPLOAD_BYTES) {
    redirect("/modules/site-map?error=size");
  }

  await mkdir(UPLOADS_DIR, { recursive: true });
  const fileName = `${crypto.randomUUID()}.jpg`;
  await writeFile(path.join(UPLOADS_DIR, fileName), encoded);

  // A new photo keeps everything drawn so far (it is all in feet) but needs
  // a new scale line, because the old one was measured on the old photo.
  const existing = await loadPlan(user.id);
  await writePlan(user.id, {
    imageFileName: fileName,
    imagePx: { width, height },
    objects: existing?.objects ?? [],
    shapes: existing?.shapes ?? [],
    northDegrees: existing?.northDegrees ?? 0,
  });
  if (existing && SAFE_UPLOAD_NAME.test(existing.imageFileName)) {
    await unlink(path.join(UPLOADS_DIR, existing.imageFileName)).catch(() => undefined);
  }
  redirect(`/modules/site-map?ok=${existing ? "replaced" : "1"}`);
}

export async function savePlan(
  input: unknown,
): Promise<{ ok: boolean; message: string }> {
  const user = await requireUser();
  const parsed = MapPlanSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message:
        "That plan did not pass our checks, so nothing was saved. Check the calibration line and the objects, then try again.",
    };
  }
  // Only the photo the server stored for this user can be saved against.
  const stored = await loadPlan(user.id);
  if (!stored || stored.imageFileName !== parsed.data.imageFileName) {
    return {
      ok: false,
      message:
        "Your site photo changed since this page loaded, so nothing was saved. Reload the page and try again.",
    };
  }
  await writePlan(user.id, parsed.data);
  const outlines = parsed.data.shapes.length;
  const objects = parsed.data.objects.length;
  return {
    ok: true,
    message: `Saved your map: ${outlines} ${outlines === 1 ? "outline" : "outlines"} and ${objects} ${objects === 1 ? "object" : "objects"}, all in feet.`,
  };
}
