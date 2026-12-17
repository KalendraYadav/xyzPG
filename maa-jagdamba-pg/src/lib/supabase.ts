import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const hasSupabase = Boolean(url && key);

let browserClient: SupabaseClient | null = null;
export function supabase() {
  if (!url || !key) throw new Error("Supabase is not configured");
  return (browserClient ??= createClient(url, key));
}

/** Server-side: confirms the bearer token belongs to a listed admin. */
export async function isAdminRequest(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token || !url || !key) return false;
  const db = createClient(url, key, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false } });
  const { data, error } = await db.rpc("is_admin");
  return !error && data === true;
}
