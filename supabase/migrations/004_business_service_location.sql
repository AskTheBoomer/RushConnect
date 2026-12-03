-- Add an editable note explaining where services are provided.
-- This does not add or require a physical business address.

alter table public.business_info
add column if not exists service_location_note text not null default '';