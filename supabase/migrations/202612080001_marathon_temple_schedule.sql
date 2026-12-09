begin;

-- The supplied schedule has no dates for HKM Coimbatore or HKM Dharmapuri.
create temporary table marathon_schedule (
  name text primary key,
  starts_on date not null,
  ends_on date not null check (ends_on >= starts_on)
) on commit drop;

insert into marathon_schedule values
  ('ISKCON Bangalore', '2026-11-29', '2027-02-07'),
  ('HKM Hyderabad', '2026-11-22', '2027-01-31'),
  ('HKM Jaipur', '2027-01-03', '2027-03-19'),
  ('HKM Ahmedabad', '2026-11-21', '2027-01-24'),
  ('HKM Vrindavan', '2027-01-17', '2027-03-21'),
  ('HKM Mumbai', '2026-11-05', '2026-12-21'),
  ('HKM Hubli', '2026-11-22', '2027-01-31'),
  ('HKM Visakhapatnam', '2026-11-23', '2027-01-31'),
  ('HKM Chennai', '2026-12-01', '2027-01-31'),
  ('HKM Vijayawada', '2026-11-13', '2027-01-16'),
  ('HKM Mysore', '2026-11-29', '2027-01-31'),
  ('HKM Guwahati', '2026-11-25', '2027-01-30'),
  ('HKM Bhilai', '2026-11-22', '2027-01-24'),
  ('HKM Mangalore', '2026-11-29', '2027-01-31'),
  ('HKM Kota', '2026-11-07', '2027-02-07'),
  ('HKM Udaipur', '2026-10-01', '2027-01-31'),
  ('HKM Jodhpur', '2026-11-28', '2027-01-31'),
  ('HKM Noida', '2027-01-17', '2027-03-21'),
  ('HKM Pune', '2026-11-29', '2027-01-12'),
  ('HKM Puri', '2026-11-01', '2027-02-02'),
  ('HKM Indore', '2026-11-13', '2027-01-26'),
  ('HKM Vadodara', '2026-11-21', '2027-01-24'),
  ('HKM Rajkot', '2026-11-21', '2027-01-24'),
  ('HKM Hindupur', '2026-11-29', '2027-02-07'),
  ('IHF Milpitas', '2026-11-21', '2027-01-24'),
  ('IHF New York/New Jersey', '2026-09-27', '2026-11-30'),
  ('IHF Boston', '2026-09-26', '2027-01-01'),
  ('HKM Johor', '2026-11-10', '2027-01-24'),
  ('HKM Dehradun', '2026-11-29', '2027-02-07'),
  ('HKM Surat', '2026-11-21', '2027-01-24'),
  ('HKM Gurugram', '2027-01-17', '2027-03-21'),
  ('HKM Penang', '2026-11-10', '2027-01-24'),
  ('HKM Trichy', '2026-11-29', '2027-02-07'),
  ('HKM Tirupati', '2026-11-22', '2026-12-24'),
  ('HKM Bellary', '2026-12-01', '2027-01-31'),
  ('HKM Kakinada', '2026-11-23', '2027-01-31');

do $$
declare
  unmatched text;
begin
  select string_agg(s.name, ', ' order by s.name)
  into unmatched
  from marathon_schedule s
  where (select count(*) from public.marathon_temples t where t.name = s.name) <> 1;

  if unmatched is not null then
    raise exception 'Expected one marathon directory entry each for: %', unmatched;
  end if;
end $$;

update public.marathon_temples t
set starts_on = s.starts_on, ends_on = s.ends_on
from marathon_schedule s
where t.name = s.name
  and t.starts_on is null and t.ends_on is null;

commit;
