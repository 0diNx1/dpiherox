import { createClient } from "@supabase/supabase-js";

/** Anonymous, read-only use. RLS applies. Returns null if env vars are missing. */
export function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
}
