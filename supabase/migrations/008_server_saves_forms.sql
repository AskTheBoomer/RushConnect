-- Let the website's server save inquiries and reviews with its secret key.
-- Run BEFORE the code that uses SUPABASE_SECRET_KEY goes live.
--
-- The secret key acts as the service_role role, which has no table rights in
-- this project by default. It gets only what the forms need: count a
-- submission toward the limit, and add an inquiry or a review.
--
-- Nothing changes for visitors yet; 009 does that. Safe to run more than once.

grant usage on schema public to service_role;
grant insert on public.inquiries, public.reviews to service_role;
grant execute on function public.allow_submission(text, text) to service_role;
