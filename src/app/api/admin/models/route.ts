import { timingSafeEqual } from "node:crypto";
import { put } from "@vercel/blob";
import { db } from "@/db";
import { assets } from "@/db/schema";
import { getRecipeById } from "@/lib/chemistry/recipes";
import { kv } from "@/lib/kv";

const MAX_BYTES = 20 * 1024 * 1024;

function authorized(req: Request): boolean {
  const token = process.env.ADMIN_TOKEN;
  if (!token || token.length < 24) return false;
  const expected = Buffer.from(`Bearer ${token}`);
  const actual = Buffer.from(req.headers.get("authorization") ?? "");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/**
 * Upload a 3-D molecule (.glb) for a reactor recipe:
 *   curl -X POST -H "Authorization: Bearer $ADMIN_TOKEN" \
 *        -F recipeId=nacl -F file=@nacl.glb https://<app>/api/admin/models
 */
export async function POST(req: Request) {
  if (!authorized(req)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!db || !process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json({ error: "Database and Blob storage must be configured." }, { status: 503 });
  }

  const form = await req.formData();
  const recipeId = form.get("recipeId");
  const file = form.get("file");
  if (typeof recipeId !== "string" || !getRecipeById(recipeId)) {
    return Response.json({ error: "Unknown recipeId" }, { status: 400 });
  }
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_BYTES) {
    return Response.json({ error: "Attach a .glb file up to 20 MB" }, { status: 400 });
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (String.fromCharCode(...bytes.slice(0, 4)) !== "glTF") {
    return Response.json({ error: "File is not a binary glTF (.glb)" }, { status: 400 });
  }

  const blob = await put(`models/${recipeId}.glb`, Buffer.from(bytes), {
    access: "public",
    contentType: "model/gltf-binary",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  const key = `glb:${recipeId}`;
  await db
    .insert(assets)
    .values({ kind: "glb_model", key, url: blob.url, contentType: "model/gltf-binary" })
    .onConflictDoUpdate({ target: assets.key, set: { url: blob.url } });
  await kv?.del(key);

  return Response.json({ ok: true, url: blob.url });
}
