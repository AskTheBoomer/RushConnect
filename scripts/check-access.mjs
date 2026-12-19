// Checks the database access rules as an anonymous visitor (TC-07, NFR-06-2).
// Uses only the public key from .env.local, the same key the website uses.
//
//   npm run check:access
//
// Every line should say PASS. Run it again whenever the access rules change.

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error("Missing Supabase values. Copy .env.example to .env.local and fill it in.");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });
let failures = 0;

function report(ok, label, detail) {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` (${detail})` : ""}`);
}

// Rows a visitor can see. A permission error counts as 0 rows, since the
// visitor is blocked from the table entirely.
async function count(table, filter) {
  let query = supabase.from(table).select("*", { count: "exact", head: true });
  if (filter) query = filter(query);
  const { count: n, error, status } = await query;
  if (error && (status === 401 || status === 403)) return 0;
  if (error) throw new Error(`${table}: ${error.message || `HTTP ${status}`}`);
  if (n === null) {
    throw new Error(
      `${table}: no response (HTTP ${status}). Check that NEXT_PUBLIC_SUPABASE_URL ` +
        "is just https://<project>.supabase.co with nothing after it.",
    );
  }
  return n;
}

try {
  // Public content should be readable.
  // The seed fills these, so a visitor should get rows back.
  for (const table of ["services", "business_info", "page_content"]) {
    const n = await count(table);
    report(n > 0, `visitor can read ${table}`, `${n} rows`);
  }

  // The gallery may have no photos yet, so only check the read is allowed.
  const { count: photoCount, error: photoReadError } = await supabase
    .from("photos")
    .select("*", { count: "exact", head: true });
  report(!photoReadError, "visitor can read photos", `${photoCount ?? 0} rows`);

  // Only published reviews should be visible. The site may have none yet,
  // so "readable" means the query is allowed, not that rows come back.
  const { count: published, error: reviewReadError } = await supabase
    .from("reviews")
    .select("*", { count: "exact", head: true })
    .eq("status", "published");
  const hidden = await count("reviews", (q) => q.neq("status", "published"));
  report(!reviewReadError, "visitor can read published reviews", `${published ?? 0} rows`);
  report(hidden === 0, "visitor cannot read pending or rejected reviews", `${hidden} rows`);

  // Inquiries must never be readable by the public.
  const inquiries = await count("inquiries");
  report(inquiries === 0, "visitor cannot read inquiries", `${inquiries} rows`);

  // The admin list must not be readable either.
  const admins = await count("admins");
  report(admins === 0, "visitor cannot read admins", `${admins} rows`);

  // Visitors must not be able to change content. The test "changes" one
  // service to the name it already has, so nothing changes even if the
  // rules were broken.
  const { data: firstService } = await supabase
    .from("services")
    .select("id, name")
    .limit(1)
    .maybeSingle();
  const { data: changed } = firstService
    ? await supabase
        .from("services")
        .update({ name: firstService.name })
        .eq("id", firstService.id)
        .select()
    : { data: [] };
  report((changed ?? []).length === 0, "visitor cannot edit services");

  // A visitor cannot sneak in a review that is already published.
  const { error: reviewError } = await supabase.from("reviews").insert({
    name: "Access check",
    rating: 5,
    comment: "This should be rejected by the access rules.",
    status: "published",
  });
  report(
    Boolean(reviewError),
    "visitor cannot submit a pre-published review",
    reviewError ? "" : 'delete the "Access check" review in the portal',
  );

  // Visitors must not be able to save forms without going through the website,
  // which would skip the bot check and the submission limit (009). These rows
  // are invalid on purpose, so nothing is saved even if the rules are open:
  // "permission denied" (42501) means blocked, any other answer means open.
  const blocked = (error) => error?.code === "42501";
  const { error: directInquiry } = await supabase.from("inquiries").insert({
    name: "",
    email: "check@example.com",
    message: "Access check",
  });
  report(blocked(directInquiry), "visitor cannot add an inquiry directly");

  const { error: directReview } = await supabase
    .from("reviews")
    .insert({ name: "", rating: 5, comment: "Access check only." });
  report(blocked(directReview), "visitor cannot add a review directly");

  // An unknown form name is turned away before anything is recorded.
  const { error: directLimit } = await supabase.rpc("allow_submission", {
    p_kind: "check",
    p_source: "check",
  });
  report(blocked(directLimit), "visitor cannot use up the submission limit");
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}

console.log(failures === 0 ? "\nAll access checks passed." : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
