begin;

lock table public.weekly_reports in share row exclusive mode;

create temporary table marathon_score_import (
  temple_id uuid,
  week_start date,
  "magazines" bigint not null,
  "small" bigint not null,
  "medium" bigint not null,
  "big" bigint not null,
  "mahaBig" bigint not null,
  "sbSets" bigint not null,
  "ccSets" bigint not null,
  "lifePatronSets" bigint not null,
  expected_version integer,
  primary key (temple_id, week_start)
) on commit drop;

-- Source: first two tabs of the updated 2026 marathon workbook.
-- The combined Bhilai-Raipur report belongs to HKM Bhilai.
insert into marathon_score_import values
  ('af63b9ca-5186-4ce3-ac02-ffbeb2323f21', '2026-11-09', 0, 30, 10, 10, 10, 0, 0, 0, null), -- HKM Penang
  ('af63b9ca-5186-4ce3-ac02-ffbeb2323f21', '2026-11-16', 20, 40, 15, 20, 20, 1, 0, 0, null), -- HKM Penang
  ('add048ae-f06c-46be-b238-8a1987b9c464', '2026-11-23', 0, 100, 100, 20, 1711, 0, 0, 0, 1), -- HKM Vijayawada
  ('af63b9ca-5186-4ce3-ac02-ffbeb2323f21', '2026-11-23', 5, 30, 25, 18, 25, 0, 0, 0, null), -- HKM Penang
  ('7184f7e4-b8c1-4786-8736-c363bf616057', '2026-11-30', 20, 100, 30, 50, 300, 2, 0, 2, null), -- HKM Hyderabad
  ('0cff3ef7-ad61-5047-a70e-68116df54620', '2026-11-30', 0, 57, 9, 31, 3312, 3, 0, 0, null), -- HKM Ahmedabad
  ('a0f48d03-2926-41ea-a8c4-43fa9c7b0506', '2026-11-30', 0, 14, 4, 1, 17, 0, 0, 0, null), -- HKM Hubli
  ('cc3e8939-44dc-455f-b11a-ac8d6f831778', '2026-11-30', 0, 78, 11, 15, 678, 0, 0, 0, null), -- HKM Visakhapatnam
  ('2838fe9d-843b-4153-928b-058f9f4ce467', '2026-11-30', 0, 72, 6, 19, 708, 5, 0, 0, null), -- HKM Chennai
  ('f0d11e67-cdef-5462-9a93-36a410360717', '2026-11-30', 0, 153, 21, 109, 4758, 16, 5, 0, null), -- HKM Mumbai
  ('add048ae-f06c-46be-b238-8a1987b9c464', '2026-11-30', 0, 42, 0, 0, 1030, 0, 0, 0, null), -- HKM Vijayawada
  ('71149881-4c37-4d3d-8aa6-f324e5774c19', '2026-11-30', 0, 22, 11, 2, 82, 1, 0, 0, null), -- HKM Bhilai
  ('14e675d2-3b29-4ef5-9805-68a2fdaf6421', '2026-11-30', 0, 10, 1, 2, 5, 1, 0, 0, null), -- HKM Udaipur
  ('a3bf4e87-a4e2-4002-a822-a9ce0df411f3', '2026-11-30', 1, 370, 12, 21, 25, 0, 0, 0, null), -- HKM Puri
  ('49498a3b-a6bc-4942-9997-ba17ddb19a17', '2026-11-30', 0, 52, 30, 30, 42, 0, 0, 0, null), -- HKM Indore
  ('cd7a1cce-2500-44a1-8759-2483075470b5', '2026-11-30', 0, 40, 16, 29, 425, 0, 0, 0, null), -- HKM Vadodara
  ('364c7bc9-8bec-4428-b0ad-178de1bd1880', '2026-11-30', 0, 9, 11, 7, 0, 0, 0, 0, null), -- IHF Boston
  ('df6b051a-903e-4d82-b0a4-a8e495e8ae56', '2026-11-30', 0, 5, 3, 10, 5, 0, 1, 0, null), -- HKM Surat
  ('af63b9ca-5186-4ce3-ac02-ffbeb2323f21', '2026-11-30', 3, 22, 19, 8, 6, 0, 0, 0, null), -- HKM Penang
  ('d9b745e0-ec7c-4c5d-b90c-1f58b848a741', '2026-11-30', 0, 20, 11, 2, 24, 0, 0, 0, null), -- HKM Trichy
  ('b3ea0bd4-f7c4-40cb-a252-117ec6053ffa', '2026-11-30', 0, 15, 0, 0, 14, 0, 0, 0, null), -- HKM Tirupati
  ('64979160-2b44-4d37-a765-a7dde3180ebc', '2026-11-30', 0, 15, 1, 2, 27, 0, 0, 0, null); -- HKM Kakinada

do $$
begin
  if not exists (
    select from public.campaigns
    where id = '148c4318-5319-4548-9aa2-a4acb8c68424'
      and name = 'Book Distribution Marathon 2026' and temple_id is null
  ) or exists (
    select from marathon_score_import i
    left join public.weekly_reports w using (temple_id, week_start)
    where w.version is distinct from i.expected_version
  ) then
    raise exception 'Campaign or report versions changed. Compare again before importing.';
  end if;
end $$;

insert into public.weekly_reports (
  temple_id, week_start, submitted_on, "magazines", "small", "medium", "big", "mahaBig", "sbSets", "ccSets", "lifePatronSets", tags
)
select temple_id, week_start, date '2026-12-08', "magazines", "small", "medium", "big", "mahaBig", "sbSets", "ccSets", "lifePatronSets",
       jsonb_build_object('campaigns', jsonb_build_array('148c4318-5319-4548-9aa2-a4acb8c68424'), 'standings_updated_on', '2026-12-08')
from marathon_score_import
where expected_version is null;

update public.weekly_reports w
set "magazines" = i."magazines",
    "small" = i."small",
    "medium" = i."medium",
    "big" = i."big",
    "mahaBig" = i."mahaBig",
    "sbSets" = i."sbSets",
    "ccSets" = i."ccSets",
    "lifePatronSets" = i."lifePatronSets",
    version = w.version + 1,
    tags = w.tags || jsonb_build_object(
      'campaigns', case when w.tags->'campaigns' ? '148c4318-5319-4548-9aa2-a4acb8c68424'
                        then w.tags->'campaigns'
                        else coalesce(w.tags->'campaigns', '[]'::jsonb) || jsonb_build_array('148c4318-5319-4548-9aa2-a4acb8c68424') end,
      'standings_updated_on', '2026-12-08'
    )
from marathon_score_import i
where i.expected_version is not null
  and w.temple_id = i.temple_id and w.week_start = i.week_start;

commit;
