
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

        callback: () => {
          setStatus("Security verification completed.");
        },

        "expired-callback": () => {
          setStatus("Your security verification expired. Please try again.");
        },

        "error-callback": () => {
          setStatus(
            "Security verification encountered a problem. Please try again.",
          );
        },

        "timeout-callback": () => {
          setStatus(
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
  }, []);

  useEffect(() => {
    if (!widgetId.current || !window.turnstile) return;

    try {
      window.turnstile.reset(widgetId.current);
      setStatus("Please complete the security verification again.");
    } catch (error) {
      console.error("Turnstile: widget reset failed", error);
      setStatus("Security verification needs to be refreshed.");
    }
  }, [resetKey]);

  useEffect(
    () => () => {
      if (widgetId.current) {
        window.turnstile?.remove(widgetId.current);
        widgetId.current = null;
      }
    },
    [],
  );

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
