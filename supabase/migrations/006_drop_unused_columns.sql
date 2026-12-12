-- Remove two columns nothing uses.
--   services.highlights:      the portal could show highlights but never let
--                             anyone add them, and every service had none.
--   business_info.owner_name: never read or written by the website or portal.
-- Run after the code that stopped using highlights is live. Safe to run more
-- than once.

alter table public.services      drop column if exists highlights;
alter table public.business_info drop column if exists owner_name;
