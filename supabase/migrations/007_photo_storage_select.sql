-- Let the owner's photo deletes actually remove the image files.
--
-- Supabase Storage only deletes files the user can also read through
-- storage.objects. 001 gave the owner insert, update and delete rules but no
-- select rule, so a delete removed 0 files without an error and left them
-- behind (6 such files were found on Dec 12 2026). The bucket is public, so
-- visitors still see images through their public links; this rule only
-- affects the database view of the files.
--
-- Safe to run more than once.

drop policy if exists "owner reads photos" on storage.objects;
create policy "owner reads photos" on storage.objects
  for select to authenticated using (bucket_id = 'photos' and public.is_admin());
