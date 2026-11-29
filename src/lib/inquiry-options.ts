// Answer choices for the guided inquiry questions (#57).
// The form shows these, the server checks against them, and
// supabase/migrations/003_inquiry_job_details.sql allows exactly these values.

// The service that turns on the cleaning questions.
export const CLEANING_SERVICE = "Cleaning";

// Evelyn's cleaning types, from her own Cleaning description.
export const CLEANING_TYPES = [
  "Light cleaning",
  "Deep cleaning",
  "Move-in / move-out",
  "Short-term rental turnover",
] as const;

export const FREQUENCIES = ["One-time", "Weekly", "Every two weeks", "Monthly"] as const;

export const SQUARE_FEET_MIN = 100;
export const SQUARE_FEET_MAX = 50000;
