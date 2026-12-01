import "server-only";
import path from "node:path";

export const UPLOAD_ROOT = path.resolve(process.cwd(), process.env.UPLOAD_DIR || "uploads");

export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

/** Resolves a public /uploads/... path to a file inside UPLOAD_ROOT, or null if it escapes. */
export function resolveUpload(parts: string[]) {
  const file = path.resolve(UPLOAD_ROOT, ...parts);
  return file.startsWith(UPLOAD_ROOT + path.sep) ? file : null;
}
