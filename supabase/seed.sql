-- Rush Connect: starting content for a fresh Supabase project.
-- Run after every file in supabase/migrations/, in order
-- (SQL Editor -> New query -> paste -> Run).
-- Matches the live site's content as of Dec 12 2026. It adds no sample
-- reviews, inquiries or photos, so a new site never shows made-up data.
-- Each block only inserts into an empty table, so running it twice is safe.

insert into public.business_info
  (id, name, tagline, phone, email, hours, service_areas, instagram_url, service_location_note)
values (
  1,
  'Evelyn Rush Solutions',
  'The Elements of Speed',
  '',
  'evelynrushsolutions@gmail.com',
  'Monday – Friday 10:00 am – 4:00 pm. Closed on weekends and Holidays',
  array['Minneapolis-St. Paul & surrounding areas'],
  'https://www.instagram.com/EvelynRushSolutions',
  'I provide personalized home services in my local service area. Contact me to confirm availability.'
)
on conflict (id) do nothing;

insert into public.page_content (page, section, body, sort_order)
select * from (values
  ('home', 'intro',
   'I bring care, consistency, and attention to detail to every home, so you can spend your time on what matters most.', 1),
  ('about', 'story',
   'Evelyn Rush founded Evelyn Rush Solutions in 2023 after more than thirty years as an accountant/tax preparer in tax-related field. I wanted more hands-on work, so I started a cleaning business of my own and run it myself.', 1),
  ('about', 'values',
   'Reliability, attention to detail, respect for your home, and honest communication.', 2)
) as v(page, section, body, sort_order)
where not exists (select 1 from public.page_content);

-- service_key links each service to its photo and colors on the website.
insert into public.services (name, service_key, description, sort_order, is_active)
select * from (values
  ('Cleaning', 'cleaning',
   'Residential cleaning services include light and deep cleaning, move-in and move-out cleaning, and short-term rental (Airbnb) turnover services. Cleaning equipment and supplies include a power scrubber, a vacuum, and an upholstery/carpet cleaner to provide thorough, detailed cleaning throughout the home.',
   1, true),
  ('Organization', 'organization',
   'Not sure where or how to begin? I bring strong organizational skills and an efficient, motivating approach to every project. I have experience with clean-outs and the removal of household, garage, and storage items. I can help you sort through belongings, decide what to keep, donate, purge, or store, creating a more organized and functional space.',
   2, true),
  ('Laundry and Ironing', 'laundry-ironing',
   'In-home laundry services include sorting, stain treatment, washing, drying, folding, ironing, and putting clothing away. Additional assistance is available with seasonal clothing organization, sorting items for donation, and donation drop-offs. Laundry products are not provided due to individual client preferences. Minimum 2-hour service.',
   3, true),
  ('Packing & Unpacking', 'packing-unpacking',
   'Assistance with packing and unpacking household items for moves. Services include organizing belongings, carefully wrapping fragile items, labeling boxes, unpacking at the new location, and arranging items to make the moving process more efficient and manageable.',
   4, true)
) as v(name, service_key, description, sort_order, is_active)
where not exists (select 1 from public.services);
