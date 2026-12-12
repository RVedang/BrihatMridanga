begin;

-- Admin dropdowns can read unpublished temples. Exclude this retired record
-- from website queries while retaining its ID for historical references.
create policy hide_retired_sri_radha_damodara_mandir
  on public.temples as restrictive
  for select to anon, authenticated
  using (id <> '36e9f29f-435e-50e4-9eab-f2d703a7df01'::uuid);

commit;
