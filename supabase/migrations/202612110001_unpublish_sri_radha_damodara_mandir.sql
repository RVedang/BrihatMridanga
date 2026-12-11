begin;

-- Remove this temple from public directories and aggregate counts while preserving historical records.
update public.temples
set approved = false
where id = '36e9f29f-435e-50e4-9eab-f2d703a7df01'::uuid
  and name = 'Sri Radha Damodara Mandir';

commit;
