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
  return {
    ...standings,
    rows: standings.rows.map((row) => ({
      ...row,
      name: normalizeTempleName(row.name),
    })),
  };
}
