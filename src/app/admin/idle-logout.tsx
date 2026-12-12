"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { logoutForInactivity } from "../login/actions";
import {
  IDLE_LIMIT_MS,
  IDLE_WARNING_MS,
  LAST_ACTIVITY_KEY,
  TIMED_OUT_URL,
} from "@/lib/admin-idle";

// Anything the owner does in the portal counts as activity.
const ACTIVITY_EVENTS = [
  "pointerdown",
  "pointermove",
  "keydown",
  "scroll",
  "touchstart",
] as const;

function lastActivity() {
  const value = Number(localStorage.getItem(LAST_ACTIVITY_KEY));
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function markActive() {
  localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
}

// Logs the owner out of the Admin Portal after 30 minutes of inactivity
// (FR-04.1, TC-04), with a warning two minutes before. The last activity
// time is shared by every open portal tab, and it is checked again when
// the owner comes back to a tab or wakes the computer.
export default function IdleLogout() {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const endingSession = useRef(false);
  const router = useRouter();

  useEffect(() => {
    if (!lastActivity()) markActive();

    let lastSaved = 0;

    // Save activity at most every few seconds; mouse movement fires often.
    const onActivity = () => {
      const now = Date.now();
      if (now - lastSaved < 5000) return;
      lastSaved = now;
      markActive();
    };

    const check = () => {
      if (endingSession.current) return;

      const last = lastActivity();

      // Another tab already ended the session after inactivity.
      if (!last) {
        endingSession.current = true;
        router.replace(TIMED_OUT_URL);
        return;
      }

      const remaining = IDLE_LIMIT_MS - (Date.now() - last);

      if (remaining <= 0) {
        endingSession.current = true;
        localStorage.removeItem(LAST_ACTIVITY_KEY);
        void logoutForInactivity();
        return;
      }

      setSecondsLeft(
        remaining <= IDLE_WARNING_MS ? Math.ceil(remaining / 1000) : null,
      );
    };

    ACTIVITY_EVENTS.forEach((name) =>
      window.addEventListener(name, onActivity, { passive: true }),
    );
    document.addEventListener("visibilitychange", check);
    const timer = window.setInterval(check, 1000);

    return () => {
      ACTIVITY_EVENTS.forEach((name) =>
        window.removeEventListener(name, onActivity),
      );
      document.removeEventListener("visibilitychange", check);
      window.clearInterval(timer);
    };
  }, [router]);

  if (secondsLeft === null) return null;

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div
      role="alert"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-lg flex-col items-center gap-3 rounded-2xl border border-[#a87bc7] bg-white px-5 py-4 text-center text-sm text-[#1d1b22] shadow-[0_8px_24px_rgba(29,27,34,0.15)] sm:flex-row sm:text-left"
    >
      <p className="flex-1">
        For your security, you will be logged out in{" "}
        <span className="font-semibold">
          {minutes}:{seconds}
        </span>{" "}
        because the portal has been inactive.
      </p>

      <button
        type="button"
        onClick={() => {
          markActive();
          setSecondsLeft(null);
        }}
        className="shrink-0 rounded-full bg-[#70438f] px-4 py-2 font-semibold text-white hover:bg-[#5a3574]"
      >
        Stay logged in
      </button>
    </div>
  );
}
