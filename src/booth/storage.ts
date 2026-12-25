import { createClient } from "@supabase/supabase-js";

const url: string | undefined = import.meta.env.VITE_SUPABASE_URL;
const key: string | undefined = import.meta.env.VITE_SUPABASE_ANON_KEY;
if (!url || !key) {
  throw new Error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env.local and fill them in.");
}

// Must match the bucket created in supabase/setup.sql.
const bucket = createClient(url, key).storage.from("photobooth");

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isSessionId = (id: string) => UUID.test(id);

/** Uploads Partner A's photos and returns the session id for the share link. */
export async function uploadSession(photo: Blob) {
  const id = crypto.randomUUID();
  const { error } = await bucket.upload(`${id}.jpg`, photo, { contentType: "image/jpeg" });
  if (error) throw error;
  return id;
}

export const sessionPhotoUrl = (id: string) => bucket.getPublicUrl(`${id}.jpg`).data.publicUrl;
