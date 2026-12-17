import { NextResponse } from "next/server";
import { z } from "zod";

// Draft plant-research endpoint stub. Always answers 501 today.
//
// TODO(ai-research): before this route ever creates records, it must:
// - parse every request body with this Zod schema (below) and reject the rest;
// - require the session from requireUser() in src/lib/auth.ts;
// - rate-limit per user and per day;
// - run model output through PlantSchema.array() before storage, so a bad
//   draft can never enter the library;
// - require at least one source URL per record;
// - render AI text as plain text only (never HTML, never markdown trusted);
// - label stored records provenance: "ai-researched" so the UI always shows
//   the "AI-researched, verify before you rely on it" badge.
const ResearchRequestSchema = z.object({
  query: z.string().min(3).max(200),
});

export async function POST(request: Request): Promise<NextResponse> {
  const parsed = ResearchRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Send a JSON body like { \"query\": \"...\" }." }, { status: 400 });
  }
  return NextResponse.json(
    { error: "Plant research is not implemented yet." },
    { status: 501 },
  );
}
