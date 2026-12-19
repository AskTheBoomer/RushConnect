-- Stop visitors from adding inquiries or reviews straight to the database
-- (FR-02.6, NFR-06-2, NFR-06-4).
-- Run AFTER 008 and AFTER a live form submission has been saved by the new
-- code. Running it earlier stops both forms from saving.
--
-- The public key is visible in the browser. Until now it could add rows
-- directly, which skipped the bot check and the limit of 3 submissions per 10
-- minutes. From here on, only the server's secret key can save a submission.
--
-- Safe to run more than once.

drop policy if exists "public submits inquiry" on public.inquiries;
drop policy if exists "public submits pending review" on public.reviews;
revoke insert on public.inquiries, public.reviews from anon, authenticated;

revoke execute on function public.allow_submission(text, text) from anon, authenticated;
