import { supabase } from "../../shared/supabase/client";

// Read by the database trigger that creates the profile (supabase/migrations/0001_profiles.sql).
export type SignUpDetails = {
  account_type: "citizen" | "volunteer";
  full_name: string;
  phone: string;
  city: string;
  district: string;
  state: string;
  volunteer?: {
    skills: string[];
    availability: string;
    emergency_name: string;
    emergency_phone: string;
    consent: boolean;
  };
};

export async function signInWithEmail(email: string, password: string) {
  if (!email || !password) throw new Error("Email and password are required.");
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

/** Returns whether the user is signed in (false when the email must be confirmed first). */
export async function signUpWithEmail(email: string, password: string, details: SignUpDetails) {
  if (!email || !password) throw new Error("Email and password are required.");
  if (password.length < 6) throw new Error("Password must be at least 6 characters.");
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: details },
  });
  if (error) throw error;
  return { signedIn: !!data.session };
}

export async function signOutApp(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
