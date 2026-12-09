import "server-only";
import { isConfigured, supabase } from "./supabase";
import { bhilaiRaipurDuplicateId, isRemovedTemple, normalizeTempleName } from "./data";
import { marathonSchedule } from "./marathon-schedule";
import {
  hkmMumbaiContact,
  plannedMarathonTemples,
} from "./marathon-planned-temples";
import type { MarathonStandings, MarathonTemple } from "./marathon";
export type MarathonEntry = MarathonTemple & {
  temple_id: string;
  starts_on: string | null;
  ends_on: string | null;
};
export async function marathonDirectory(): Promise<MarathonEntry[]> {
  if (!isConfigured()) return [];
  const client = await supabase();
  const { data, error } = await client
    .from("marathon_temples")
    .select("*")
    .order("name");
  if (error && error.code !== "PGRST205") throw error;
  // Serve the corrected contact while the data migration is pending.
  return ((data || []) as MarathonEntry[]).filter(
    (temple) => temple.temple_id !== bhilaiRaipurDuplicateId && !isRemovedTemple(temple.temple_id),
  ).map((temple) => {
    const name = normalizeTempleName(temple.name);
    const dates = marathonSchedule[name];
    const contact =
      temple.name === "HKM Mumbai" &&
      temple.city === "Mumbai" &&
      temple.country === "India" &&
      temple.spoc === "Gaurmandal Prabhu" &&
      temple.email === "gmnd@hkmmumbai.org" &&
      temple.phone === "9784592103"
        ? hkmMumbaiContact
        : {};
    return {
      ...temple,
      ...contact,
      name,
      ...(dates && !temple.starts_on && !temple.ends_on
        ? { starts_on: dates[0], ends_on: dates[1] }
        : {}),
    };
  }).sort((a, b) => a.name.localeCompare(b.name));
}
export async function marathonPublicDirectory(): Promise<MarathonTemple[]> {
  const saved = await marathonDirectory();
  return saved.length ? saved : plannedMarathonTemples;
}
export async function marathonStandings(): Promise<MarathonStandings> {
  const empty = { rows: [], asOf: null, startedCount: 0, refreshAt: null };
  if (!isConfigured()) return empty;
  const client = await supabase();
  const { data, error } = await client.rpc("marathon_cumulative_standings");
  if (error && error.code !== "PGRST202") throw error;
  const standings: MarathonStandings = data || empty;
  const suppliedPoints = new Map([
    ["ISKCON Bangalore", 51845],
    ["HKM Guwahati", 100260],
  ]);
  const rowsByName = new Map(
    standings.rows.map((row) => {
      const name = normalizeTempleName(row.name);
      return [name, { ...row, name, points: suppliedPoints.get(name) ?? row.points }];
    }),
  );
  for (const [name, category, points] of [
    ["ISKCON Bangalore", "Maha Big", 51845],
    ["HKM Guwahati", "Small", 100260],
  ] as const) {
    if (!rowsByName.has(name)) rowsByName.set(name, { name, category, points, rank: 0 });
  }
  const rows = [...rowsByName.values()]
    .sort((a, b) => a.category.localeCompare(b.category) || b.points - a.points || a.name.localeCompare(b.name))
    .map((row, index, sorted) => ({
      ...row,
      rank: sorted.slice(0, index).filter((prior) => prior.category === row.category).length + 1,
    }));
  return {
    ...standings,
    rows,
    startedCount: Math.max(standings.startedCount, rows.length),
  };
}
