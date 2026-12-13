"use client";

import { useActionState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { login, type LoginState } from "./actions";
import { LAST_ACTIVITY_KEY, LOGIN_PATH_KEY } from "@/lib/admin-idle";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(login, {});

  // Start the inactivity clock fresh on the next login (FR-04.1), and
  // remember this page's private address so logged-out portal tabs can
  // come back here.
  useEffect(() => {
    localStorage.removeItem(LAST_ACTIVITY_KEY);
    localStorage.setItem(LOGIN_PATH_KEY, window.location.pathname);
  }, []);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm">
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-[#70438f] focus:outline-none focus:ring-2 focus:ring-[#a87bc7]/30"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-[#70438f] focus:outline-none focus:ring-2 focus:ring-[#a87bc7]/30"
        />
      </label>

      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-[#70438f] px-4 py-2.5 font-semibold text-white hover:bg-[#5a3574] disabled:opacity-50"
      >
        {pending ? "Logging in..." : "Log in"}
      </button>
    </form>
  );
}

// Explains an automatic logout after 30 minutes of inactivity (FR-04.1).
export function TimeoutNotice() {
  const searchParams = useSearchParams();

  if (searchParams.get("reason") !== "timeout") return null;

  return (
    <p
      role="status"
      className="mb-4 rounded-lg border border-[#e3d5ed] bg-[#f3edf8] px-3 py-2 text-sm text-[#3d3846]"
    >
      You were logged out after 30 minutes of inactivity. Please log in again.
    </p>
  );
}
