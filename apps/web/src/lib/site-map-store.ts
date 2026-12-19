import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  StoredMapPlanSchema,
  type StoredMapPlan,
} from "../../../../packages/core/src/schemas/map.ts";

/**
 * The one place site-map plans are read and written, one file per user.
 * The upload action, the save action and the page all go through here, so
 * what you save is exactly what you see when you come back.
 *
 * TODO(db): move to the real database together with auth. Callers only use
 * loadPlan/writePlan, so that swap stays inside this file.
 */

const PLANS_DIR = path.join(process.cwd(), ".data", "plans");
const SAFE_USER_ID = /^[A-Za-z0-9_-]{1,64}$/;

function planPath(userId: string): string {
  if (!SAFE_USER_ID.test(userId)) {
    throw new Error("Refusing to build a plan path from an unsafe user id.");
  }
  return path.join(PLANS_DIR, `${userId}.json`);
}

/** The user's saved plan, or null when there is none or it is unreadable. */
export async function loadPlan(userId: string): Promise<StoredMapPlan | null> {
  try {
    const raw = await readFile(planPath(userId), "utf8");
    const parsed = StoredMapPlanSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Validates and saves the plan; writes to a temp file first so a crash never leaves half a file. */
export async function writePlan(userId: string, plan: StoredMapPlan): Promise<void> {
  const valid = StoredMapPlanSchema.parse(plan);
  const target = planPath(userId);
  await mkdir(PLANS_DIR, { recursive: true });
  const temp = `${target}.${crypto.randomUUID()}.tmp`;
  await writeFile(temp, JSON.stringify(valid, null, 2));
  await rename(temp, target);
}
