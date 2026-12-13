"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { adminLoginPath } from "@/lib/admin-login-path";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Enter your email and password." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Same message either way, so the form doesn't reveal which emails exist.
    return { error: "Incorrect email or password." };
  }

  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(adminLoginPath());
}

// Called by the Admin Portal after 30 minutes of inactivity (FR-04.1).
// Ends the session in this browser only, so the owner stays logged in on
// her other devices.
export async function logoutForInactivity() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect(`${adminLoginPath()}?reason=timeout`);
}
