// Plain service helpers with no database code, so both the browser forms and
// the server can import them.

// The inquiry form's cleaning questions are tied to this service's name,
// so the portal does not let the owner rename it.
export const LOCKED_NAME_KEY = "cleaning";

// The original four services, in the order the site has always shown them.
// Used only when the saved services cannot be loaded.
export const DEFAULT_SERVICE_NAMES = [
  "Cleaning",
  "Organization",
  "Laundry and Ironing",
  "Packing & Unpacking",
];

// Average star rating rounded to one decimal place, or null with no ratings.
// The public Reviews section and the Admin Portal both use this.
export function averageRating(ratings: number[]): string | null {
  if (ratings.length === 0) return null;
  const total = ratings.reduce((sum, rating) => sum + rating, 0);
  return (total / ratings.length).toFixed(1);
}
