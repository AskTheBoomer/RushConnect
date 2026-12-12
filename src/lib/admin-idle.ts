// Admin Portal inactivity timeout (FR-04.1, TC-04).

// Log the owner out after this long with no activity in the portal.
export const IDLE_LIMIT_MS = 30 * 60 * 1000;

// Show a warning this long before the logout.
export const IDLE_WARNING_MS = 2 * 60 * 1000;

// Time of the owner's last activity, shared by every open portal tab.
export const LAST_ACTIVITY_KEY = "admin-last-activity";

// Where an inactivity logout sends the owner; the login page explains it.
export const TIMED_OUT_URL = "/login?reason=timeout";
