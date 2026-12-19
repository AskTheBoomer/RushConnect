-- Remove database leftovers nothing uses, and tighten table rights.
-- Run AFTER the code that stopped using the two sort_order columns is live.
-- Running it earlier breaks the photo gallery and the portal's Content page.
-- Safe to run more than once.

begin;

-- 1. Columns nothing needs. Photos were never given an order, and the page
--    text is looked up by name. services.sort_order stays: the owner sets it.
alter table public.photos       drop column if exists sort_order;
alter table public.page_content drop column if exists sort_order;

-- 2. The portal never overwrites an image file. Replacing one uploads a new
--    file and deletes the old one.
drop policy if exists "owner updates photos" on storage.objects;

-- 3. Visitors can't read hidden services. This rule was already on the live
--    database but not in these files. The owner still sees every service
--    through "owner manages services".
drop policy if exists "public read services" on public.services;
create policy "public read services" on public.services
  for select to anon, authenticated using (is_active = true);

-- 4. Table rights the website never uses. Row level security already blocks
--    the admins and business_info changes, but it does not cover TRUNCATE.
revoke truncate, references, trigger on all tables in schema public
  from anon, authenticated, service_role;
revoke insert, update, delete on public.admins from authenticated;
revoke insert, delete on public.business_info from authenticated;

commit;
