import "server-only";

// The owner login page's public address (#100).
//
// The login page lives at src/app/login, but visitors never reach it as
// /login. They reach it at a private address set in the ADMIN_LOGIN_PATH
// environment variable (Vercel → Settings → Environment Variables), and
// src/proxy.ts shows the login page there. The address is kept out of the
// code because the repository is public.
//
// If ADMIN_LOGIN_PATH is missing or invalid, the login stays at /login so
// the owner is never locked out; it just isn't hidden until the setting is
// fixed. After changing the setting, redeploy for it to take effect.

const DEFAULT_LOGIN_PATH = "/login";

// Lowercase letters, numbers and single hyphens, at least 8 characters.
const VALID_PATH = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Addresses the site already uses, which can't double as the login.
const RESERVED = new Set(["admin", "login"]);

export function adminLoginPath() {
  const raw = (process.env.ADMIN_LOGIN_PATH ?? "").trim().replace(/^\/+|\/+$/g, "");

  if (!raw) return DEFAULT_LOGIN_PATH;

  if (raw.length < 8 || !VALID_PATH.test(raw) || RESERVED.has(raw)) {
    console.warn(
      "ADMIN_LOGIN_PATH is not a valid address; the login is at /login until it is fixed.",
    );
    return DEFAULT_LOGIN_PATH;
  }

  return `/${raw}`;
}

