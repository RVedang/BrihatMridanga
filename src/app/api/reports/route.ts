import { formatPoints, weeklyCategories } from "@/lib/weekly-distribution";
import { weeklyCategoryLabels } from "@/lib/weekly-distribution";
import { scores, dashboard, type Dashboard } from "@/lib/data";
import {
  todayIn,
  validateRange,
  dateLabel,
  shiftDate,
  validDate,
} from "@/lib/dates";
import { cellsToPdf } from "@/lib/report-pdf";

const uuid = /^[0-9a-f-]{36}$/i;
const categories = Object.keys(weeklyCategoryLabels);
const EARLIEST_EXPORT = "2000-01-01";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  let range;
  try {
    range = validateRange(q.get("start") || "", q.get("end") || "");
  } catch {
    return new Response("Invalid date range", { status: 400 });
  }
  const latestYear = Number(todayIn().slice(0, 4)) + 1;
  if (
    range.start < EARLIEST_EXPORT ||
    Number(range.end.slice(0, 4)) > latestYear
  )
    return new Response(
      `Exports cover ${EARLIEST_EXPORT.slice(0, 4)} to ${latestYear}. Choose a date range within those years.`,
      { status: 400 },
    );
  const campaign = q.get("campaign") || undefined,
    temple = q.get("temple") || undefined,
    centre = q.get("centre") || undefined,
    country = (q.get("country") || "").slice(0, 120) || undefined,
    category = q.get("category") || undefined,
    week = q.get("week") || undefined,
    view = q.get("view") || "weekly",
    format = q.get("format") || "csv",
    spreadsheet = format === "xls",
    pdf = format === "pdf";
  if (week && !validDate(week))
    return new Response("Invalid week", { status: 400 });
  if (campaign && !uuid.test(campaign))
    return new Response("Invalid campaign", { status: 400 });
  if (temple && !uuid.test(temple))
    return new Response("Invalid temple", { status: 400 });
  if (centre && !uuid.test(centre))
    return new Response("Invalid center", { status: 400 });
  if (category && !categories.includes(category))
    return new Response("Invalid book type", { status: 400 });

  const filtered = Boolean(temple || centre || country || category);
  const dash = await dashboard({
    start: range.start,
    end: range.end,
    campaign,
    temple,
    centre,
    country,

    category,
  });
  let cells: unknown[][];
  if (view === "full") {
    if (!dash) return new Response("Dashboard unavailable", { status: 503 });
    cells = workbook(dash, range);
  } else if (view === "temples" && !filtered && !dash) {
    const rows = await scores(range.start, range.end, campaign, centre);
    cells = [
      [
        "Temple",
        "Country",
        "Books",
        "Sets",
        "Points",

        "Incomplete reports",
        "Start date (inclusive)",
        "End date (inclusive)",
      ],
      ...rows.map((r) => [
        r.temple_name,
        r.country,
        r.books,
        r.sets || 0,
        formatPoints(r.points),

        r.incomplete_reports,
        range.start,
        range.end,
      ]),
    ];
  } else {
    if (!dash) return new Response("Dashboard unavailable", { status: 503 });
    const table = tables[view];
    if (!table) return new Response("Unknown view", { status: 400 });
    const [header, rows] = table(
      view === "weekly" && week
        ? {
            ...dash,
            weekly: dash.weekly.filter((row) => row.week_start === week),
          }
        : dash,
    );
    const scope = [
      range.start,
      range.end,
      country || "",

      category ? weeklyCategoryLabels[category] : "",
    ];
    cells = [
      [
        ...header,
        "Start date (inclusive)",
        "End date (inclusive)",
        "Country filter",

        "Book type filter",
      ],
      ...rows.map((r) => [...r, ...scope]),
    ];
  }
  const ext = pdf ? "pdf" : spreadsheet ? "xls" : "csv";
  const body = pdf
    ? cellsToPdf(cells)
    : spreadsheet
      ? excelXml(cells)
      : csvText(cells);
  return new Response(body, {
    headers: {
      "Content-Type": pdf
        ? "application/pdf"
        : spreadsheet
          ? "application/vnd.ms-excel; charset=utf-8"
          : "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${view}-${range.start}-${range.end}.${ext}"`,
      "Cache-Control": "no-store",
    },
  });
}

function csvText(cells: unknown[][]) {
  const escape = (v: unknown) => {
    let s = String(v ?? "");
    if (/^[=+@\-\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  return "\uFEFF" + cells.map((row) => row.map(escape).join(",")).join("\r\n");
}

function excelXml(cells: unknown[][]) {
  const xml = (s: string) =>
    s
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  const cell = (v: unknown) => {
    if (v === null || v === undefined || v === "") return "<Cell/>";
    const n = typeof v === "number" ? v : Number(v);
    const numeric =
      Number.isFinite(n) &&
      (typeof v === "number" || String(v).trim() === String(n));
    if (typeof v === "string" && /^\d+\.\d{2}$/.test(v))
      return `<Cell ss:StyleID="points"><Data ss:Type="Number">${v}</Data></Cell>`;
    if (numeric) return `<Cell><Data ss:Type="Number">${n}</Data></Cell>`;
    let s = String(v);
    if (/^[=+@\-\t\r]/.test(s)) s = "'" + s;
    return `<Cell><Data ss:Type="String">${xml(s)}</Data></Cell>`;
  };
  const rows = cells
    .map((row) => `<Row>${row.map(cell).join("")}</Row>`)
    .join("");
  const columnCount = Math.max(1, ...cells.map((row) => row.length));
  const columns = Array.from({ length: columnCount }, (_, index) => {
    const length = Math.max(
      5,
      ...cells.map((row) => String(row[index] ?? "").length),
    );
    return `<Column ss:AutoFitWidth="0" ss:Width="${Math.min(230, Math.max(38, length * 5.2 + 12))}"/>`;
  }).join("");
  return (
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<?mso-application progid="Excel.Sheet"?>` +
    `<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" ` +
    `xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">` +
    `<Styles><Style ss:ID="points"><NumberFormat ss:Format="0.00"/></Style></Styles>` +
    `<Worksheet ss:Name="Reports"><Table>${columns}${rows}</Table></Worksheet>` +
    `</Workbook>`
  );
}

type Table = (d: Dashboard) => [string[], unknown[][]];
const measure = ["Total books distributed", "Total sets distributed", "Points"];
const tables: Record<string, Table> = {
  weekly: (d) => [
    [
      "Temple",
      "Reporting week",
      ...weeklyCategories.map((c) => c[1]),
      ...measure,
      "Category breakdown pending",
    ],
    [...d.weekly]
      .sort(
        (a, b) =>
          Number(b.points) - Number(a.points) ||
          a.temple_name.localeCompare(b.temple_name),
      )
      .map((r) => [
        r.temple_name,
        `${dateLabel(r.week_start)} – ${dateLabel(shiftDate(r.week_start, 0, 6))}`,
        ...weeklyCategories.map(([k]) => r[k]),
        r.books,
        r.sets,
        formatPoints(r.points),
        r.pending,
      ]),
  ],
  temples: (d) => [
    ["Rank", "Temple", "Country", ...measure, "Reports", "Incomplete reports"],
    [...d.by_temple]
      .sort(
        (a, b) =>
          Number(b.points) - Number(a.points) ||
          a.temple_name.localeCompare(b.temple_name),
      )
      .map((r, i) => [
        i + 1,
        r.temple_name,
        r.country,
        r.books,
        r.sets,
        formatPoints(r.points),

        r.reports,
        r.incomplete_reports,
      ]),
  ],
  countries: (d) => [
    ["Rank", "Country", ...measure, "Temples", "Reports"],
    [...d.by_country]
      .sort((a, b) => Number(b.points) - Number(a.points))
      .map((r, i) => [
        i + 1,
        r.country,
        r.books,
        r.sets,
        formatPoints(r.points),

        r.temples,
        r.reports,
      ]),
  ],
  centres: (d) => [
    ["Rank", "Center", "Temple", "Country", ...measure, "Reports"],
    d.by_centre.map((r, i) => [
      i + 1,
      r.centre_name,
      r.temple_name,
      r.country,
      r.books,
      r.sets,
      formatPoints(r.points),

      r.reports,
    ]),
  ],
  categories: (d) => [
    ["Book type", ...measure],
    d.by_category.map((r) => [
      weeklyCategoryLabels[r.category],
      r.books,
      r.sets,
      formatPoints(r.points),
    ]),
  ],
  languages: (d) => [
    ["Language", ...measure],
    d.by_language.map((r) => [
      r.language,
      r.books,
      r.sets,
      formatPoints(r.points),
    ]),
  ],
  teams: (d) => [
    ["Rank", "Team", "Temple", "Country", ...measure, "Reports"],
    d.by_team.map((r, i) => [
      i + 1,
      r.name,
      r.temple_name,
      r.country,
      r.books,
      r.sets,
      formatPoints(r.points),

      r.reports,
    ]),
  ],
  individuals: (d) => [
    ["Rank", "Individual", "Temple", "Country", ...measure, "Reports"],
    d.by_individual.map((r, i) => [
      i + 1,
      r.name,
      r.temple_name,
      r.country,
      r.books,
      r.sets,
      formatPoints(r.points),

      r.reports,
    ]),
  ],
  monthly: (d) => [
    ["Month", ...measure, "Reports"],
    [...d.by_month]
      .sort((a, b) => Number(b.points) - Number(a.points))
      .map((r) => [
        r.month,
        r.books,
        r.sets,
        formatPoints(r.points),
        r.reports,
      ]),
  ],
  yearly: (d) => [
    ["Year", ...measure, "Reports"],
    d.by_month
      .reduce<Dashboard["by_year"]>((result, month) => {
        const year = Number(month.month.slice(0, 4));
        const existing = result.find((row) => Number(row.year) === year);
        if (existing) {
          existing.books = Number(existing.books) + Number(month.books);
          existing.sets = Number(existing.sets) + Number(month.sets);
          existing.points = Number(existing.points) + Number(month.points);
          existing.reports = Number(existing.reports) + Number(month.reports);
        } else result.push({ ...month, year });
        return result;
      }, [])
      .sort((a, b) => Number(b.points) - Number(a.points))
      .map((r) => [r.year, r.books, r.sets, formatPoints(r.points), r.reports]),
  ],
  daily: (d) => [
    ["Date", ...measure, "Reports"],
    [...(d.by_day || [])]
      .sort((a, b) => Number(b.points) - Number(a.points))
      .map((r) => [r.day, r.books, r.sets, formatPoints(r.points), r.reports]),
  ],
  campaigns: (d) => [
    ["Type", "Campaign", "Temple", "Temples", ...measure, "Reports"],
    (d.by_campaign || []).map((r) => [
      r.temple_id ? "Regional" : "Movement-wide",
      r.campaign_name,
      r.temple_id || "",
      r.temples,
      r.books,
      r.sets,
      formatPoints(r.points),

      r.reports,
    ]),
  ],
};

function section(title: string, table: [string[], unknown[][]]): unknown[][] {
  return [[title], table[0], ...table[1], []];
}

function workbook(
  d: Dashboard,
  range: { start: string; end: string },
): unknown[][] {
  return [
    [`Brihat Mridanga reports ${range.start} to ${range.end}`],
    [
      "Weekly totals are included by week-ending date; partial weeks are not split.",
    ],
    ["Measure", "Value"],
    ["Books", d.totals.books],
    ["Sets", d.totals.sets],
    ["Points", formatPoints(d.totals.points)],
    ["Temples", d.totals.temples],
    ["Countries", d.totals.countries],
    [],
    ...section("Weekly distributions", tables.weekly(d)),
    ...section("Country summary", tables.countries(d)),
    ...section("Temple performance", tables.temples(d)),
    ...(d.by_day?.length
      ? [
          [
            "Daily records: actual distribution dates only; excludes weekly-only submissions and may differ from summary totals.",
          ],
          ...section("Daily records", tables.daily(d)),
        ]
      : []),
    ...section("Monthly reports", tables.monthly(d)),
  ];
}
