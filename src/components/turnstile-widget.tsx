
"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: string;
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          "timeout-callback"?: () => void;
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export default function TurnstileWidget({
  resetKey,
}: {
  resetKey: unknown;
}) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [status, setStatus] = useState("");

  // Safely reset the existing Cloudflare widget.
  const resetWidget = useCallback((message: string) => {
    const turnstile = window.turnstile;
    const id = widgetId.current;

    if (!turnstile || !id) {
      setStatus(message);
      return;
    }

    try {
      turnstile.reset(id);
      setStatus(message);
    } catch (error) {
      console.error("Turnstile: widget reset failed", error);

      setStatus(
        "Security verification needs to be refreshed. Please try again.",
      );
    }
  }, []);

  // Initialize the Cloudflare widget once the script is ready.
  const render = useCallback(() => {
    if (!siteKey) {
      setStatus("Security verification is temporarily unavailable.");
      return;
    }

    if (!window.turnstile || !container.current || widgetId.current) {
      return;
    }

    try {
      widgetId.current = window.turnstile.render(container.current, {
        sitekey: siteKey,
        theme: "light",

        // Verification completed successfully.
        callback: () => {
          setStatus("Security verification completed.");
        },

        // Verification token expired.
        "expired-callback": () => {
          setStatus(
            "Your security verification expired. Please try again.",
          );
        },

        // Attempt to reset after a verification error.
        "error-callback": () => {
          resetWidget(
            "Security verification encountered a problem. Please try again.",
          );
        },

        // Attempt to reset after a verification timeout.
        "timeout-callback": () => {
          resetWidget(
            "Security verification timed out. Please complete it again.",
          );
        },
      });
    } catch (error) {
      console.error("Turnstile: widget initialization failed", error);

      setStatus(
        "Security verification could not be loaded. Please refresh the page.",
      );
    }
  }, [resetWidget]);

  // Reset after the server returns a new submission state.
  useEffect(() => {
    if (!window.turnstile || !widgetId.current) {
      return;
    }

    resetWidget("Please complete the security verification again.");
  }, [resetKey, resetWidget]);

  // Remove the widget when the component unmounts.
  useEffect(
    () => () => {
      const id = widgetId.current;

      if (id && window.turnstile) {
        try {
          window.turnstile.remove(id);
        } catch (error) {
          console.error("Turnstile: widget cleanup failed", error);
        }

        widgetId.current = null;
      }
    },
    [],
  );

  // Handle a missing public site key.
  if (!siteKey) {
    return (
      <p role="status" className="text-sm text-red-700">
        Security verification is temporarily unavailable. Please try again
        later.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={render}
        onError={() => {
          setStatus(
            "Security verification could not be loaded. Please refresh the page.",
          );
        }}
      />

      <div ref={container} />

      {status && (
        <p
          role="status"
          aria-live="polite"
          className="text-sm text-[#687386]"
        >
          {status}
        </p>
      )}
    </div>
  );
}
