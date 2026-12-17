import { readFile } from "node:fs/promises";
import path from "node:path";

/** Only exact re-encoded upload names may be served; no traversal, no SVG. */
const SAFE_UPLOAD_NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
): Promise<Response> {
  const { file } = await params;
  if (!SAFE_UPLOAD_NAME.test(file)) {
    return new Response("Not found.", { status: 404 });
  }
  try {
    const bytes = await readFile(
      path.join(process.cwd(), ".data", "uploads", file),
    );
    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return new Response("Not found.", { status: 404 });
  }
}
