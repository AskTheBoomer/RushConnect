-- Rush Connect: guided inquiry questions on the contact form (#57).
-- Run in Supabase after 002: SQL Editor -> New query -> paste -> Run.
-- Safe to run more than once.
--
-- Adds the job details a customer gives before their contact information:
-- the size of the home, the type of cleaning, how often, and where the home is.
-- Every column is optional, so inquiries saved before this change stay valid
-- and services other than Cleaning can leave the cleaning questions empty.

alter table public.inquiries
  add column if not exists square_feet   integer check (square_feet between 100 and 50000),
  add column if not exists cleaning_type text check (cleaning_type in (
    'Light cleaning', 'Deep cleaning', 'Move-in / move-out', 'Short-term rental turnover'
  )),
  add column if not exists frequency     text check (frequency in (
    'One-time', 'Weekly', 'Every two weeks', 'Monthly'
  )),
  add column if not exists location      text check (char_length(location) <= 100);
