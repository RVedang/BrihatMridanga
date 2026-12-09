begin;

-- Keep historical records and foreign keys. Public reporting already
-- excludes unapproved temples when aggregating books, sets and points.
update public.temples
set approved = false
where (id, name) in (
  ('da62f927-c45b-46aa-acd5-9c8dc95413d2'::uuid, 'HKM Coimbatore'),
  ('8b04d15d-7d4b-45ed-91a4-7cecd9e8a89b'::uuid, 'HKM Dharmapuri')
);

commit;
