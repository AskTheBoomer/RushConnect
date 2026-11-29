
// Server-side check of the Cloudflare Turnstile token sent with a form.
// (FR-02.6, TC-06). The secret key only exists on the server.

const VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

// Only accept verification responses for these website hostnames.
const ALLOWED_HOSTNAMES = new Set([
  "localhost",
  "127.0.0.1",
  "rush-connect-virid.vercel.app",
]);

type TurnstileResponse = {
  success?: boolean;
  hostname?: string;
  "error-codes"?: string[];
};

export async function verifyTurnstile(
  token: string,
  ip: string | null,
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  // Reject if the server secret is missing.
  if (!secret) {
    console.error(
      "Turnstile: TURNSTILE_SECRET_KEY is not set; rejecting submission.",
    );
    return false;
  }

  // Reject empty tokens.
  if (!token) {
    console.error("Turnstile: empty verification token.");
    return false;
  }

  const body = new URLSearchParams({
    secret,
    response: token,
  });

  if (ip) {
    body.set("remoteip", ip);
  }

  try {
    const response = await fetch(VERIFY_URL, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8000),
    });

    // Reject unsuccessful HTTP responses before parsing JSON.
    if (!response.ok) {
      console.error(
        "Turnstile: Cloudflare returned HTTP status",
        response.status,
      );
      return false;
    }

    const result = (await response.json()) as TurnstileResponse;

    // Reject unsuccessful Turnstile verification.
    if (result.success !== true) {
      console.error(
        "Turnstile: token verification was unsuccessful.",
        result["error-codes"] ?? [],
      );
      return false;
    }

    // Verify that Cloudflare identifies an approved hostname.
    const hostname = result.hostname?.toLowerCase();

    if (!hostname || !ALLOWED_HOSTNAMES.has(hostname)) {
      console.error(
        "Turnstile: verification returned an unexpected hostname.",
        hostname ?? "missing hostname",
      );
      return false;
    }

    return true;
  } catch (error) {
    // Reject network errors, timeouts, and invalid responses.
    console.error(
      "Turnstile: verification request failed.",
      error,
    );
    return false;
  }
}
