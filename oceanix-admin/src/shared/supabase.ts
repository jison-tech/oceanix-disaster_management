import { createClient } from "@supabase/supabase-js";

export const supabaseUrl: string | undefined = import.meta.env.VITE_SUPABASE_URL;
export const supabaseKey: string | undefined = import.meta.env.VITE_SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Set VITE_SUPABASE_URL and VITE_SUPABASE_KEY in oceanix-admin/.env.local.");
}

export const supabase = createClient(supabaseUrl, supabaseKey);
