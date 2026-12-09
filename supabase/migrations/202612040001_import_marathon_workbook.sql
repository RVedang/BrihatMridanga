begin;
LOCK TABLE public.weekly_reports IN SHARE ROW EXCLUSIVE MODE;
insert into public.weekly_reports("temple_id","week_start","submitted_on","magazines","small","medium","big","mahaBig","sbSets","ccSets","lifePatronSets","tags") values
('6ad209ca-bf2f-4410-b6d7-4a891d6e53d3','2026-09-21','2026-12-04',0,11,22,25,95,5,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('6ad209ca-bf2f-4410-b6d7-4a891d6e53d3','2026-09-28','2026-12-04',0,2,1,2,11,3,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('6ad209ca-bf2f-4410-b6d7-4a891d6e53d3','2026-10-05','2026-12-04',0,1,0,1,2,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('6ad209ca-bf2f-4410-b6d7-4a891d6e53d3','2026-10-12','2026-12-04',0,0,1,1,3,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('6ad209ca-bf2f-4410-b6d7-4a891d6e53d3','2026-10-19','2026-12-04',0,12,9,13,79,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('6ad209ca-bf2f-4410-b6d7-4a891d6e53d3','2026-10-26','2026-12-04',0,11,5,22,31,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('a3bf4e87-a4e2-4002-a822-a9ce0df411f3','2026-11-02','2026-12-04',0,200,25,17,25,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('6ad209ca-bf2f-4410-b6d7-4a891d6e53d3','2026-11-02','2026-12-04',0,19,20,42,73,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('a3bf4e87-a4e2-4002-a822-a9ce0df411f3','2026-11-09','2026-12-04',0,258,36,44,38,2,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('49498a3b-a6bc-4942-9997-ba17ddb19a17','2026-11-09','2026-12-04',2,16,7,10,10,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('6ad209ca-bf2f-4410-b6d7-4a891d6e53d3','2026-11-09','2026-12-04',0,1,1,2,7,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('0cff3ef7-ad61-5047-a70e-68116df54620','2026-11-16','2026-12-04',0,38,17,3,157,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('a0f48d03-2926-41ea-a8c4-43fa9c7b0506','2026-11-16','2026-12-04',2,13,2,2,3,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('f0d11e67-cdef-5462-9a93-36a410360717','2026-11-16','2026-12-04',0,14,0,250,1663,8,1,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('14e675d2-3b29-4ef5-9805-68a2fdaf6421','2026-11-16','2026-12-04',0,3,2,0,0,1,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('a3bf4e87-a4e2-4002-a822-a9ce0df411f3','2026-11-16','2026-12-04',0,131,5,5,80,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('49498a3b-a6bc-4942-9997-ba17ddb19a17','2026-11-16','2026-12-04',0,12,10,16,15,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('7184f7e4-b8c1-4786-8736-c363bf616057','2026-11-23','2026-12-04',0,100,20,30,850,1,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('0cff3ef7-ad61-5047-a70e-68116df54620','2026-11-23','2026-12-04',0,615,55,47,2793,1,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('a0f48d03-2926-41ea-a8c4-43fa9c7b0506','2026-11-23','2026-12-04',0,5,0,0,11,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('cc3e8939-44dc-455f-b11a-ac8d6f831778','2026-11-23','2026-12-04',0,0,0,0,228,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('f0d11e67-cdef-5462-9a93-36a410360717','2026-11-23','2026-12-04',0,186,23,189,3180,8,3,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('add048ae-f06c-46be-b238-8a1987b9c464','2026-11-23','2026-12-04',0,100,100,20,1608,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('14e675d2-3b29-4ef5-9805-68a2fdaf6421','2026-11-23','2026-12-04',0,4,0,2,5,2,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('a3bf4e87-a4e2-4002-a822-a9ce0df411f3','2026-11-23','2026-12-04',0,159,17,8,14,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('49498a3b-a6bc-4942-9997-ba17ddb19a17','2026-11-23','2026-12-04',2,15,4,4,6,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('cd7a1cce-2500-44a1-8759-2483075470b5','2026-11-23','2026-12-04',0,3,0,3,80,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('364c7bc9-8bec-4428-b0ad-178de1bd1880','2026-11-23','2026-12-04',15,20,10,5,5,4,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('df6b051a-903e-4d82-b0a4-a8e495e8ae56','2026-11-23','2026-12-04',0,15,7,3,10,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb),
('64979160-2b44-4d37-a765-a7dde3180ebc','2026-11-23','2026-12-04',0,0,0,0,100,0,0,0,'{"campaigns": ["148c4318-5319-4548-9aa2-a4acb8c68424"], "standings_updated_on": "2026-12-04"}'::jsonb)
on conflict(temple_id,week_start) do update set "magazines"=excluded."magazines","small"=excluded."small","medium"=excluded."medium","big"=excluded."big","mahaBig"=excluded."mahaBig","sbSets"=excluded."sbSets","ccSets"=excluded."ccSets","lifePatronSets"=excluded."lifePatronSets",version=weekly_reports.version+1,tags=weekly_reports.tags || excluded.tags;
CREATE OR REPLACE FUNCTION public.marathon_cumulative_standings()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
with roster(name, category, starts_on, ends_on) as (
  values
  ('ISKCON Bangalore', 'Maha Big', date '2026-11-29', date '2027-02-07'),
  ('HKM Hyderabad', 'Big', date '2026-11-22', date '2027-01-31'),
  ('HKM Jaipur', 'Big', date '2026-11-22', date '2027-01-31'),
  ('HKM Ahmedabad', 'Big', date '2026-11-21', date '2027-01-24'),
  ('HKM Vrindavan', 'Big', date '2027-01-17', date '2027-03-21'),
  ('HKM Mumbai', 'Big', date '2026-11-05', date '2026-12-21'),
  ('HKM Hubli', 'Medium', date '2026-11-22', date '2027-01-31'),
  ('HKM Visakhapatnam', 'Medium', date '2026-11-23', date '2027-01-31'),
  ('HKM Chennai', 'Medium', date '2026-12-01', date '2027-01-31'),
  ('HKM Vijayawada', 'Small', date '2026-11-13', date '2027-01-16'),
  ('HKM Mysore', 'Small', date '2026-11-29', date '2027-01-31'),
  ('HKM Guwahati', 'Small', date '2026-11-25', date '2027-01-30'),
  ('HKM Bhilai', 'Small', date '2026-11-22', date '2027-01-24'),
  ('HKM Mangalore', 'Small', date '2026-11-29', date '2027-01-31'),
  ('HKM Kota', 'Small', date '2026-11-07', date '2027-02-07'),
  ('HKM Udaipur', 'Small', date '2026-10-01', date '2027-01-31'),
  ('HKM Jodhpur', 'Small', date '2026-11-28', date '2027-01-31'),
  ('HKM Noida', 'Small', date '2027-01-17', date '2027-03-21'),
  ('HKM Pune', 'Small', date '2026-11-29', date '2027-01-12'),
  ('HKM Puri', 'Small', date '2026-11-01', date '2027-02-02'),
  ('HKM Indore', 'Small', date '2026-11-13', date '2027-11-26'),
  ('HKM Raipur', 'Small', date '2026-11-22', date '2027-01-24'),
  ('HKM Vadodara', 'Small', date '2026-11-21', date '2027-01-24'),
  ('HKM Rajkot', 'Small', date '2026-11-21', date '2027-01-24'),
  ('HKM Hindupur', 'Small', date '2026-11-29', date '2027-02-07'),
  ('IHF Milpitas', 'Maha Small', date '2026-11-21', date '2027-01-24'),
  ('IHF New York/New Jersey', 'Maha Small', date '2026-09-27', date '2026-11-30'),
  ('IHF Boston', 'Maha Small', date '2026-09-26', date '2027-01-01'),
  ('HKM Johor', 'Maha Small', date '2026-11-10', date '2026-01-24'),
  ('HKM Surat', 'Maha Small', date '2026-11-21', date '2027-01-24'),
  ('HKM Gurugram', 'Maha Small', date '2027-01-17', date '2027-03-21'),
  ('HKM Penang', 'Maha Small', date '2026-11-10', date '2027-01-24'),
  ('HKM Trichy', 'Maha Small', date '2026-11-29', date '2026-02-07'),
  ('HKM Tirupati', 'Maha Small', date '2026-11-22', date '2026-12-24'),
  ('HKM Bellary', 'Maha Small', date '2026-12-01', date '2026-01-31'),
  ('HKM Kakinada', 'Maha Small', date '2026-11-23', date '2027-01-31')
), eligible as (
  select m.temple_id,r.name,r.category,
    case when w.week_start+6 <= (now() at time zone t.timezone)::date
      then w.week_start+6
      else greatest(w.week_start, least(w.submitted_on,(now() at time zone t.timezone)::date))
    end reporting_date,
    coalesce((select sum(j.value::numeric * public.category_point_hundredths(j.key))
      from jsonb_each_text(to_jsonb(w)) j where j.key in
      ('magazines','small','medium','big','mahaBig','sbSets','ccSets','lifePatronSets')),0) hundredths
  from roster r
  join public.marathon_temples m on m.name=r.name
  join public.temples t on t.id=m.temple_id and t.approved
  join public.weekly_reports w on w.temple_id=m.temple_id
  where w.week_start <= (now() at time zone t.timezone)::date
    and exists (select from public.campaigns c
      where c.name='Book Distribution Marathon 2026' and c.temple_id is null
      and w.tags->'campaigns' ? c.id::text)
), totals as (
  select temple_id,name,category,sum(hundredths)/100 points
  from eligible group by temple_id,name,category
), ranked as (
  select row_number() over(partition by category order by points desc,name,temple_id) rank,
    name,category,points from totals
)
select jsonb_build_object(
  'rows',coalesce((select jsonb_agg(r order by category,rank) from ranked r),'[]'),
  'asOf',greatest((select max(reporting_date) from eligible),(select max((w.tags->>'standings_updated_on')::date) from public.weekly_reports w where w.tags->'campaigns' ? '148c4318-5319-4548-9aa2-a4acb8c68424')),
  'startedCount',(select count(distinct temple_id) from totals),
  'refreshAt',(date_trunc('day',now() at time zone 'Asia/Kolkata')+interval '1 day') at time zone 'Asia/Kolkata'
);
$function$
;
commit;
select public.marathon_cumulative_standings();