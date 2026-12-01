import { readFile } from "node:fs/promises";
import path from "node:path";
import { IMAGE_TYPES, resolveUpload } from "@/lib/uploads";

const MIME = Object.fromEntries(Object.entries(IMAGE_TYPES).map(([mime, ext]) => [ext, mime]));

/** Serves images uploaded through the admin portal (they live outside /public). */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const file = resolveUpload((await params).path);
  const type = file && MIME[path.extname(file).slice(1).toLowerCase()];
  if (!file || !type) return new Response("Not found", { status: 404 });
  try {
    const data = await readFile(file);
    return new Response(new Uint8Array(data), {
      headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
