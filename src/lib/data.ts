import "server-only";
import { cache } from "react";
import { isConfigured, supabase } from "./supabase";
import { withSampleContent } from "@/data/sample-content";
export const bhilaiRaipurDuplicateId = "cf51e301-6985-4720-ab05-bfcd23e76156";
export const removedTempleIds = [
  "da62f927-c45b-46aa-acd5-9c8dc95413d2",
  "8b04d15d-7d4b-45ed-91a4-7cecd9e8a89b",
  "36e9f29f-435e-50e4-9eab-f2d703a7df01",
] as const;

export function isRemovedTemple(id: string | null | undefined) {
  return removedTempleIds.some((removed) => removed === id);
}

function visibleTempleRecord(row: { temple_id?: string | null }) {
  return !isRemovedTemple(row.temple_id);
}
export function normalizeTempleName(name: string) {
  if (name === "Hare Krishna Movement - Mumbai") return "HKM Mumbai";
  if (name === "Hare Krishna Mandir - Ahmedabad") return "HKM Ahmedabad";
  if (name === "HKM Bhilai") return "HKM Bhilai-Raipur";
  return name;
}
export type Temple = {
  id: string;
  name: string;
  country: string;
  city: string;
  timezone: string;
  information?: string;
  contact?: string;
  approved?: boolean;
};
export type Campaign = {
 logo_url?:string;
  id: string;
  name: string;
  description: string;
  temple_id: string | null;
  starts_on: string;
  ends_on: string;
  fallback_year: number | null;
  instructions: string;
  target_books: number | null;
};
export type RecordItem = {
 logo_url?:string;
  id: string;
  name: string;
  temple_id: string;
  coordinator_name?: string;
  centre_id?: string | null;
  member_ids?: string[];
};
export type TeamMember = {
  id: string;
  name: string;
  coordinator: boolean;
};
export type TempleTeam = {
  id: string;
  name: string;
  centre_id: string | null;
  centre_name: string | null;
  coordinator_name: string;
  members: TeamMember[];
};
export type Score = {
  temple_id: string;
  temple_name: string;
  country: string;
  books: number;
  sets: number;
  points: number;
  incomplete_reports: number;
};
export type Content = {
  id: string;
  temple_id: string | null;
  centre_id?: string | null;
  kind:
    | "story"
    | "resource"
    | "event"
    | "testimonial"
    | "initiative"
    | "photo"
    | "community_story";
  story_type?: string;
  person_name?: string;
  title: string;
  body: string;
  language: string;
  link_url: string;
  image_url?: string;
  published: boolean;
  starts_at: string | null;
  ends_at: string | null;
  location: string;
  created_at: string;
};
export type WeeklyReport = import("./weekly-distribution").Quantities & {
 id:string; temple_id:string; week_start:string; submitted_on:string; version:number;
 pending:number; books:number; sets:number; tags:Record<string,string[]>;
};

async function loadCentres(client: Awaited<ReturnType<typeof supabase>>) {
  const listed = await client.rpc("public_centre_list");
  if (!listed.error)
    return { data: (listed.data as RecordItem[]) || [], error: null };
  return client.from("centres").select("id,name,temple_id").order("name");
}

/** Shared by generateMetadata and the page within one request. */
export const publicData = cache(loadPublicData);
async function loadPublicData() {
  if (!isConfigured())
    return {
      temples: [] as Temple[],
      campaigns: [] as Campaign[],
      content: withSampleContent([]),
      centres: [] as RecordItem[],
      targets: [] as Target[],
      monthlyTargets: [] as MonthlyTarget[],
      connected: false,
    };
  const client = await supabase();
  const results = await Promise.all([
    // Signed-in admins can also read unpublished temples in the portal.
    client.from("temples").select("*").eq("approved", true).order("name"),
    client
      .from("campaigns")
      .select("*")
      .order("starts_on", { ascending: false }),
    client
      .from("content")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false }),
    loadCentres(client),
    client.from("targets").select("id,year,temple_id,books"),
    client.from("monthly_targets").select("id,year,month,temple_id,books"),
  ]);
  const fatal = [results[0].error, results[1].error, results[2].error].filter(
    (error): error is NonNullable<typeof error> => Boolean(error),
  );
  if (fatal.length) {
    if (fatal.every(isMissingSchema))
      return {
        temples: [] as Temple[],
        campaigns: [] as Campaign[],
        content: withSampleContent([]),
        centres: [] as RecordItem[],
        targets: [] as Target[],
        monthlyTargets: [] as MonthlyTarget[],
        connected: false,
      };
    throw new Error(`Unable to load portal data. ${fatal[0].message}`);
  }
  const temples = (results[0].data as Temple[]).filter(
    (temple) => temple.id !== bhilaiRaipurDuplicateId && !isRemovedTemple(temple.id),
  ).map((temple) => {
    if (temple.id === "f0d11e67-cdef-5462-9a93-36a410360717")
      return { ...temple, name: "HKM Mumbai" };
    if (temple.id === "0cff3ef7-ad61-5047-a70e-68116df54620")
      return { ...temple, name: "HKM Ahmedabad" };
    return { ...temple, name: normalizeTempleName(temple.name) };
  });
  return {
    temples,
    campaigns: (results[1].data as Campaign[]).filter(visibleTempleRecord),
    content: withSampleContent(((results[2].data as Content[]) || []).filter(visibleTempleRecord)),
    centres: (
      results[3].error ? [] : ((results[3].data as RecordItem[]) || []).filter(visibleTempleRecord)
    ),
    targets: results[4].error ? [] : ((results[4].data as Target[]) || []).filter(visibleTempleRecord),
    monthlyTargets: results[5].error
      ? []
      : ((results[5].data as MonthlyTarget[]) || []).filter(visibleTempleRecord),
    connected: true,
  };
}
export type DailyScore = Measure & { day: string; reports: number };

export async function scores(
  start: string,
  end: string,
  campaign?: string,
  centre?: string,
): Promise<Score[]> {
  return (await dashboard({start,end,campaign,centre}))?.by_temple || [];
}

export type DashboardFilters = {
  start: string;
  end: string;
  campaign?: string;
  country?: string;
  temple?: string;
  centre?: string;
  language?: string;
  category?: string;
};
export type Measure = { books: number; sets: number; points:number };
export type Dashboard = {
  weekly: (import("./weekly-distribution").Quantities & { week_start:string; books:number; sets:number; points:number; pending:number; temple_name:string; country:string })[];
  range: { start: string; end: string };
  totals: Measure & {
    reports: number;
    incomplete_reports: number;
    temples: number;
    countries: number;
  };
  all_time: Measure & { reports: number; first_date: string | null };
  previous: Measure & { start: string; end: string };
  excluded_total_only: number;
  by_year: (Measure & { year: number; reports: number })[];
  by_month: (Measure & { month: string; reports: number })[];
  by_day: (Measure & { day: string; reports: number })[];
  by_campaign: (Measure & {
    campaign_id: string;
    campaign_name: string;
    fallback_year: number | null;
    temple_id: string | null;
    reports: number;
    temples: number;
  })[];
  by_country: (Measure & { country: string; temples: number; reports: number })[];
  by_temple: (Measure & {
    temple_id: string;
    temple_name: string;
    country: string;
    reports: number;
    incomplete_reports: number;
  })[];
  by_centre: (Measure & {
    centre_id: string;
    centre_name: string;
    temple_name: string;
    country: string;
    reports: number;
  })[];
  by_category: (Measure & { category: string })[];
  by_language: (Measure & { language: string })[];
  by_individual: (Measure & {
    individual_id: string;
    name: string;
    temple_name: string;
    country: string;
    reports: number;
  })[];
  by_team: (Measure & {
    team_id: string;
    name: string;
    temple_name: string;
    country: string;
    reports: number;
  })[];
  targets: {
    year: number;
    temple_id: string | null;
    temple_name: string | null;
    country: string | null;
    books: number;
  }[];
  options: { languages: string[]; countries: string[] };
};
export type Target = {
  id: string;
  year: number;
  temple_id: string | null;
  books: number;
};
export type MonthlyTarget = {
  id: string;
  year: number;
  month: number;
  temple_id: string;
  books: number;
};
/** Filtered public aggregates for the dashboard. Returns null when the
 *  backend is not configured or the dashboard migration is not applied. */
export async function dashboard(
  filters: DashboardFilters,
): Promise<Dashboard | null> {
  if (!isConfigured()) return null;
  const client = await supabase();
  const args: Record<string, string | null> = {
    start_date: filters.start,
    end_date: filters.end,
    selected_campaign: filters.campaign || null,
    selected_country: filters.country || null,
    selected_temple: filters.temple || null,
    selected_language: filters.language || null,
    selected_category: filters.category || null,
  };
  if (filters.centre) args.selected_centre = filters.centre;
  const first = await client.rpc("public_weekly_dashboard", args);
  if (!first.error) return normalizeDashboard(first.data as Dashboard);
  if (filters.centre && isMissingSchema(first.error)) {
    delete args.selected_centre;
    const retry = await client.rpc("public_weekly_dashboard", args);
    if (!retry.error) return normalizeDashboard(retry.data as Dashboard);
    if (isMissingSchema(retry.error)) return null;
    throw new Error(`Unable to load the dashboard. ${retry.error.message}`);
  }
  if (isMissingSchema(first.error)) return null;
  throw new Error(`Unable to load the dashboard. ${first.error.message}`);
}

function normalizeDashboard(dashboard: Dashboard): Dashboard {
  const templeName = <T extends { temple_name: string }>(row: T): T => ({
    ...row,
    temple_name: normalizeTempleName(row.temple_name),
  }) as T;
  return {
    ...dashboard,
    weekly: dashboard.weekly.map(templeName),
    by_temple: dashboard.by_temple.map(templeName),
    by_centre: dashboard.by_centre.map(templeName),
    by_individual: dashboard.by_individual.map(templeName),
    by_team: dashboard.by_team.map(templeName),
    targets: dashboard.targets.filter(visibleTempleRecord).map((row) =>
      row.temple_name
        ? { ...row, temple_name: normalizeTempleName(row.temple_name) }
        : row,
    ),
  };
}

function isMissingSchema(error: { code?: string; message?: string }) {
  const code = error.code || "";
  const message = (error.message || "").toLowerCase();
  return (
    code === "PGRST205" ||
    code === "PGRST202" ||
    code === "42P01" ||
    message.includes("schema cache") ||
    message.includes("could not find the function") ||
    message.includes("does not exist")
  );
}

function namesMatch(a: string, b: string) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

export async function templeTeams(templeId: string): Promise<TempleTeam[]> {
  if (!isConfigured()) return [];
  const client = await supabase();
  const { data, error } = await client.rpc("public_temple_teams", {
    tid: templeId,
  });
  if (error) {
    if (isMissingSchema(error)) return [];
    throw new Error(`Unable to load temple teams. ${error.message}`);
  }
  return ((data as TempleTeam[]) || []).map((team) => {
    const members = [...(team.members || [])];
    const hasCoordinator = members.some(
      (m) => m.coordinator || namesMatch(m.name, team.coordinator_name),
    );
    if (!hasCoordinator && team.coordinator_name)
      members.unshift({
        id: `coordinator-${team.id}`,
        name: team.coordinator_name,
        coordinator: true,
      });
    else
      for (const member of members)
        if (namesMatch(member.name, team.coordinator_name))
          member.coordinator = true;
    members.sort(
      (a, b) => Number(b.coordinator) - Number(a.coordinator) || a.name.localeCompare(b.name),
    );
    return { ...team, members };
  });
}
