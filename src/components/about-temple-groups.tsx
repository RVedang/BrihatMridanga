"use client";

import { useState } from "react";
import Link from "next/link";
import type { Temple } from "@/lib/data";
import { marathonCategories, type MarathonCategory } from "@/lib/marathon";

// Temple sizes from the 2026 marathon roster, using the public directory names.
const templesBySize: Record<MarathonCategory, readonly string[]> = {
  "Maha Big": ["ISKCON Bangalore"],
  Big: ["HKM Hyderabad", "HKM Jaipur", "HKM Ahmedabad", "HKM Vrindavan", "HKM Mumbai"],
  Medium: ["HKM Hubli", "HKM Visakhapatnam", "HKM Chennai"],
  Small: [
    "HKM Vijayawada", "HKM Mysore", "HKM Guwahati", "HKM Bhilai-Raipur",
    "HKM Mangalore", "HKM Kota", "HKM Udaipur", "HKM Jodhpur", "HKM Noida",
    "HKM Pune", "HKM Puri", "HKM Indore", "HKM Vadodara", "HKM Rajkot", "HKM Hindupur",
  ],
  "Maha Small": [
    "IHF Milpitas", "IHF New York/New Jersey", "IHF Boston", "HKM Johor",
    "HKM Dehradun", "HKM Surat", "HKM Gurugram", "HKM Penang", "HKM Trichy",
    "HKM Tirupati", "HKM Bellary", "HKM Kakinada",
  ],
};
const sizeByTemple = new Map(
  marathonCategories.flatMap((size) => templesBySize[size].map((name) => [name, size] as const)),
);
const options = [
  ["country", "Group by country"],
  ["category", "Group by category"],
] as const;
const uncategorized = "Category not assigned";

type DirectoryTemple = Pick<Temple, "id" | "name" | "country" | "city">;

export function AboutTempleGroups({ temples }: { temples: DirectoryTemple[] }) {
  const [groupBy, setGroupBy] = useState<"country" | "category">("country");
  if (!temples.length) return <p>Participating temples will appear here as they are added.</p>;

  const groups = new Map<string, DirectoryTemple[]>();
  for (const temple of [...temples].sort((a, b) => a.name.localeCompare(b.name))) {
    const group = groupBy === "country"
      ? temple.country || "Country to be added"
      : sizeByTemple.get(temple.name) ?? uncategorized;
    const members = groups.get(group) ?? [];
    members.push(temple);
    groups.set(group, members);
  }
  const order = groupBy === "country"
    ? [...groups.keys()].sort((a, b) => a.localeCompare(b))
    : [...marathonCategories, uncategorized];

  return (
    <>
      <div className="chips about-temple-grouping" role="group" aria-label="Group participating temples">
        {options.map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={groupBy === value ? "chip chip-on" : "chip"}
            aria-pressed={groupBy === value}
            onClick={() => setGroupBy(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="about-regions">
        {order.map((group) => {
          const members = groups.get(group);
          if (!members) return null;
          return (
            <div key={group} className="about-region">
              <h3>
                {group}
                <small>{members.length} {members.length === 1 ? "temple" : "temples"}</small>
              </h3>
              <ul>
                {members.map((temple) => (
                  <li key={temple.id}>
                    <Link href={`/temples/${temple.id}`}>
                      {temple.name}
                      {temple.city ? ` · ${temple.city}` : ""}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </>
  );
}
