import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { put } from "@vercel/blob";
import type { Pool } from "pg";

const limit = 3 * 1024 * 1024;

async function imageBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing image");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        throw new Error("Image exceeds 3 MiB");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks);
}

export async function uploadImage(pool: Pool, token: string, request: Request) {
  const input = sharp(await imageBody(request), {
    limitInputPixels: 16_000_000,
    failOn: "warning",
  });
  const metadata = await input.metadata();
  if (!["jpeg", "png", "webp"].includes(metadata.format) || (metadata.pages ?? 1) > 1)
    throw new Error("Expected a still JPEG, PNG, or WebP image");
  const { data, info } = await input.rotate().webp().toBuffer({ resolveWithObject: true });
  const id = randomUUID();
  const pathname = "cms/media/" + id + ".webp";
  // Reserve the immutable key before uploading so a failed final write leaves a traceable asset.
  await pool.query(
    "INSERT INTO cms_media(id,pathname,width,height,bytes) VALUES ($1,$2,$3,$4,$5)",
    [id, pathname, info.width, info.height, data.length],
  );
  const blob = await put(pathname, data, {
    access: "public",
    token,
    contentType: "image/webp",
    addRandomSuffix: false,
  });
  await pool.query("UPDATE cms_media SET url=$2 WHERE id=$1", [id, blob.url]);
  return { id, url: blob.url, width: info.width, height: info.height };
}
