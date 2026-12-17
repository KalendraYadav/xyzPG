"use client";
import { supabase } from "./supabase";

async function token() {
  const { data } = await supabase().auth.getSession();
  return data.session?.access_token ?? "";
}
export async function api<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, { method: "POST", headers: { Authorization: `Bearer ${await token()}`, "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data as T;
}
export const publish = () => api("/api/revalidate").catch(() => {});

export type Row = Record<string, string>;
export type Rent = { today: string; whatsappReady: boolean; offsets: number[]; students: Row[]; schedule: Row[]; payments: Row[]; logs: Row[] };
export const sheet = <T = Rent>(action: string, payload?: unknown) => api<T>("/api/students", { action, payload });

export const date = (iso: string) => (iso ? new Date(iso.slice(0, 10) + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");

async function resize(bitmap: ImageBitmap, width: number, alpha = false): Promise<Blob> {
  const w = Math.min(width, bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = Math.round((bitmap.height * w) / bitmap.width);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const to = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.8));
  let blob = await to("image/webp");
  if (blob?.type !== "image/webp") blob = await to(alpha ? "image/png" : "image/jpeg"); // some browsers cannot write WebP
  if (!blob) throw new Error("Could not process this image.");
  return blob;
}

async function put(blob: Blob, name: string) {
  const bucket = supabase().storage.from("media");
  const { error } = await bucket.upload(name, blob, { contentType: blob.type, cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  return bucket.getPublicUrl(name).data.publicUrl;
}

/** Compresses in the browser into up to three widths before uploading. Also strips camera GPS data. */
export async function uploadImage(file: File, alpha = false) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error(`${file.name}: this image format is not supported. Use JPG, PNG or WebP.`);
  });
  const id = crypto.randomUUID();
  const sizes: Record<string, string> = {};
  const paths: string[] = [];
  for (const width of [...new Set([480, 960, 1600].map((w) => Math.min(w, bitmap.width)))]) {
    const blob = await resize(bitmap, width, alpha);
    const path = `${id}-${width}.${blob.type.split("/")[1].replace("jpeg", "jpg")}`;
    sizes[width] = await put(blob, path);
    paths.push(path);
  }
  return { id, url: Object.values(sizes).at(-1)!, sizes, paths };
}

export async function uploadVideo(file: File) {
  if (!["video/mp4", "video/webm"].includes(file.type)) throw new Error("Use an MP4 or WebM video.");
  if (file.size > 50 * 1024 * 1024) throw new Error("Video is over 50 MB. Upload it to YouTube and paste the link instead.");
  const id = crypto.randomUUID();
  const path = `${id}.${file.type.split("/")[1]}`;
  return { id, url: await put(file, path), paths: [path] };
}

export async function removeFiles(paths: string[]) {
  if (paths.length) await supabase().storage.from("media").remove(paths);
}
