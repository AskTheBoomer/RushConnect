-- Let the owner add, reorder and hide services from the Admin Portal (FR-05.1).
--
-- 1. service_key and is_active were added to the live database by hand.
--    These lines record them in the repository. They change nothing where
--    the columns already exist.
--      service_key: a short fixed id ("cleaning") that links a service to its
--                   photo and colors on the website, even if it is renamed.
--      is_active:   false hides a service from the website without deleting
--                   it, so reviews and inquiries that name it keep their history.
-- 2. The website now shows services in sort_order. The saved order did not
--    match the order the site showed, so it is set once to the current order.
--
-- Run once, before the portal's reorder buttons go live. Running it again
-- later would undo any order the owner has set in the portal.

alter table public.services
  add column if not exists service_key text,
  add column if not exists is_active   boolean not null default true;

create unique index if not exists services_service_key_unique
  on public.services (service_key);

update public.services set sort_order = 1 where service_key = 'cleaning';
update public.services set sort_order = 2 where service_key = 'organization';
update public.services set sort_order = 3 where service_key = 'laundry-ironing';
update public.services set sort_order = 4 where service_key = 'packing-unpacking';
