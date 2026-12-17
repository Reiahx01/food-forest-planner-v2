"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { redirect } from "next/navigation";
import { MapPlanSchema } from "../../../packages/core/src/schemas/map.ts";
import { requireUser } from "../../../apps/web/src/lib/auth.ts";

/**
 * Every write path in the app goes through this module (plus the plants
 * research stub), and every one of them validates input with Zod and
 * authorizes through requireUser() before touching storage.
 */

const DATA_DIR = path.join(process.cwd(), ".data");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const PLANS_DIR = path.join(DATA_DIR, "plans");

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const ALLOWED_UPLOAD_FIELDS = new Set(["image"]);

/** Magic-byte sniffing; the declared MIME type is never trusted. */
function sniffImageType(bytes: Uint8Array): "jpeg" | "png" | "webp" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "png";
  }
  if (
    bytes.length >= 12 &&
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

const SavePlanSchema = MapPlanSchema;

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
  let encoded: Uint8Array;
  let width: number;
  let height: number;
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
  await writeFile(
    path.join(UPLOADS_DIR, "plan-meta.json"),
    JSON.stringify(
      { user: user.id, fileName, width, height, objects: [] },
      null,
      2,
    ),
  );
  redirect("/modules/site-map?ok=1");
}

export async function savePlan(input: unknown): Promise<{ ok: boolean; message: string }> {
  const user = await requireUser();
  const parsed = SavePlanSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message:
        "That plan did not pass our checks, so nothing was saved. Check the calibration line and the objects, then try again.",
    };
  }
  await mkdir(PLANS_DIR, { recursive: true });
  await writeFile(
    path.join(PLANS_DIR, `${user.id}.json`),
    JSON.stringify(parsed.data, null, 2),
  );
  return { ok: true, message: "Saved your map objects in feet." };
}
