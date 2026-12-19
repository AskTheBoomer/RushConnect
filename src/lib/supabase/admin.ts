import "server-only";
import { createClient } from "@supabase/supabase-js";

// Supabase client that uses the secret key. Only the form actions use it, to
// count a submission toward the limit and save it. Visitors have no right to
// do either with the public key (009), so every submission has to pass the
// checks in src/app/actions.ts.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error("SUPABASE_SECRET_KEY is not set; forms can't be saved.");
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
