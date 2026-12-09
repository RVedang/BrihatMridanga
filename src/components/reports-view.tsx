"use client";
import { formatPoints, weeklyCategories } from "@/lib/weekly-distribution";
import { Fragment, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileSpreadsheet, FileText, Table } from "lucide-react";
import type {
  Campaign,
  Dashboard,
  DailyScore,
  RecordItem,
  Score,
  Temple,
} from "@/lib/data";
import { dateLabel, monthLabel, shiftDate, todayIn } from "@/lib/dates";
import { number } from "@/components/ui";
import { TableScroll } from "@/components/table-scroll";
import { CampaignSelect } from "@/components/campaign-select";
import { Select } from "@/components/select";
import { DateRangeFields } from "@/components/date-field";

export function ReportFilters({
  start,
  end,
  campaign,
  country,
  temple,
  centre,
  campaigns,
  temples,
  centres,
  countries,
}: {
  start: string;
  end: string;
  campaign?: string;
  country?: string;
  temple?: string;
  centre?: string;
  campaigns: Campaign[];
  temples: Temple[];
  centres: RecordItem[];
  countries: string[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const [countryName, setCountryName] = useState(country || "");
  const [templeId, setTempleId] = useState(temple || "");
  const [centreId, setCentreId] = useState(centre || "");
  const [campaignId, setCampaignId] = useState(campaign || "");
  const [range, setRange] = useState({ start, end });
  const [presetVersion, setPresetVersion] = useState(0);
  const currentToday = todayIn();
  const [activePreset, setActivePreset] = useState(
    start === `${currentToday.slice(0, 4)}-01-01` &&
      end === `${currentToday.slice(0, 4)}-12-31`
      ? "year"
      : start === `${currentToday.slice(0, 7)}-01` &&
          end ===
            new Date(
              Date.UTC(
                Number(currentToday.slice(0, 4)),
                Number(currentToday.slice(5, 7)),
                0,
              ),
            )
              .toISOString()
              .slice(0, 10)
        ? "month"
        : "",
  );
  const selectRange = (next: { start: string; end: string }, apply = false) => {
    if (apply && formRef.current) {
      const params = new URLSearchParams();
      new FormData(formRef.current).forEach((value, key) => {
        if (typeof value === "string" && value) params.set(key, value);
      });
      params.set("start", next.start);
      params.set("end", next.end);
      router.push(`/reports?${params.toString()}`, { scroll: false });
      return;
    }
    setRange(next);
    setPresetVersion((value) => value + 1);
  };
  const today = todayIn();
  const chosenCampaign = campaigns.find((c) => c.id === campaignId);
  const templesShown = countryName
    ? temples.filter((t) => t.country === countryName)
    : temples;
  const centresShown = centres.filter((c) => {
    if (templeId) return c.temple_id === templeId;
    if (!countryName) return true;
    return temples.some(
      (t) => t.id === c.temple_id && t.country === countryName,
    );
  });
  return (
    <form
      method="get"
      ref={formRef}
      className="filter-bar report-filters no-print"
      aria-label="Report filters"
    >
      <label>
        Country
        <Select
          name="country"
          searchable
          placeholder="All countries"
          value={countryName}
          onChange={(e) => {
            const next = e.target.value;
            setCountryName(next);
            setCampaignId("");
            const current = temples.find((t) => t.id === templeId);
            if (next && current && current.country !== next) {
              setTempleId("");
              setCentreId("");
            }
          }}
        >
          {countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      </label>
      <label>
        Temple
        <Select
          key={`temple-${countryName || "all"}`}
          name="temple"
          searchable
          placeholder="All temples"
          value={templesShown.some((t) => t.id === templeId) ? templeId : ""}
          onChange={(e) => {
            setTempleId(e.target.value);
            setCentreId("");
            setCampaignId("");
          }}
        >
          {templesShown.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
              {countryName ? "" : ` · ${t.country}`}
            </option>
          ))}
        </Select>
      </label>
      <label>
        Center
        <Select
          key={`centre-${countryName || "all"}-${templeId || "all"}`}
          name="centre"
          searchable
          placeholder="All centers"
          value={centresShown.some((c) => c.id === centreId) ? centreId : ""}
          onChange={(e) => setCentreId(e.target.value)}
        >
          {centresShown.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </label>
      <label>
        Campaign
        <CampaignSelect
          campaigns={campaigns}
          temples={temples}
          country={countryName || undefined}
          temple={
            templesShown.some((t) => t.id === templeId) ? templeId : undefined
          }
          value={campaignId}
          onChange={setCampaignId}
        />
      </label>
      <div className="filter-dates">
        <div className="report-date-controls">
          <div
            className="report-presets"
            role="group"
            aria-label="Date shortcuts"
          >
            <button
              type="button"
              aria-pressed={activePreset === "month"}
              onClick={() => (
                setActivePreset("month"),
                selectRange(
                  {
                    start: `${today.slice(0, 7)}-01`,
                    end: new Date(
                      Date.UTC(
                        Number(today.slice(0, 4)),
                        Number(today.slice(5, 7)),
                        0,
                      ),
                    )
                      .toISOString()
                      .slice(0, 10),
                  },
                  true,
                )
              )}
            >
              This month
            </button>
            <button
              type="button"
              aria-pressed={activePreset === "year"}
              onClick={() => (
                setActivePreset("year"),
                selectRange(
                  {
                    start: `${today.slice(0, 4)}-01-01`,
                    end: `${today.slice(0, 4)}-12-31`,
                  },
                  true,
                )
              )}
            >
              This year
            </button>
            <button
              type="button"
              aria-pressed={activePreset === "campaign"}
              disabled={!chosenCampaign?.starts_on || !chosenCampaign?.ends_on}
              onClick={() =>
                chosenCampaign &&
                (setActivePreset("campaign"),
                selectRange({
                  start: chosenCampaign.starts_on,
                  end: chosenCampaign.ends_on,
                }))
              }
            >
              Campaign period
            </button>
            <span>Or choose custom dates below</span>
          </div>
          <DateRangeFields
            key={presetVersion}
            start={range.start}
            end={range.end}
          />
        </div>
        <button className="button" type="submit">
          Apply filters
        </button>
      </div>
    </form>
  );
}

const reportTabs = [
  ["temples", "Temple performance"],
  ["weekly", "Weekly reports"],
  ["monthly", "Monthly trends"],
  ["countries", "Country summary"],
] as const;
type ReportTab = (typeof reportTabs)[number][0] | "daily";

export function ReportsView({
  start,
  end,
  dash,
  days,
  rows,
  connected,
  exportCsv,
  exportXls,
  exportPdf,
  scope,
}: {
  start: string;
  end: string;
  dash: Dashboard | null;
  days: DailyScore[];
  rows: Score[];
  connected: boolean;
  exportCsv: string;
  exportXls: string;
  exportPdf: string;
  scope: string;
  temples?: Temple[];
  catalogCampaigns?: Campaign[];
}) {
  const [tab, setTab] = useState<ReportTab>("temples");
  const [allReports, setAllReports] = useState(false);
  const [week, setWeek] = useState("");
  const tabs: readonly (readonly [ReportTab, string])[] = days.length
    ? [...reportTabs, ["daily", "Daily records"]]
    : reportTabs;
  const totals = dash?.totals;
  const ranked = [...rows].sort(
    (a, b) =>
      Number(b.points) - Number(a.points) ||
      a.temple_name.localeCompare(b.temple_name),
  );
  const total = (key: "books" | "sets" | "points") =>
    totals?.[key] ?? rows.reduce((sum, row) => sum + Number(row[key] || 0), 0);
  const download = (href: string) => {
    const [path, query] = href.split("?");
    const params = new URLSearchParams(query);
    params.set("view", allReports ? "full" : tab);
    if (!allReports && tab === "weekly" && week) params.set("week", week);
    return `${path}?${params}`;
  };
  return (
    <>
      <p className="report-scope">{scope}</p>
      <section
        className="report-panel report-overview"
        aria-label="Selected period summary"
      >
        <div className="stats">
          {[
            [
              "Points",
              formatPoints(total("points")),
              "From reports in this period",
            ],
            [
              "Books distributed",
              number(total("books")),
              "Individual books and magazines",
            ],
            [
              "Sets distributed",
              number(total("sets")),
              "Counted separately from books",
            ],
            [
              "Reporting temples",
              number(totals?.temples ?? rows.length),
              "With reports in this period",
            ],
          ].map(([label, value, note]) => (
            <div key={label}>
              <span>{label}</span>
              <strong>{connected ? value : "—"}</strong>
              <small>{note}</small>
            </div>
          ))}
        </div>
        <p className="report-help">
          Totals include complete reporting weeks whose ending date falls
          between {dateLabel(start)} and {dateLabel(end)}. Partial weeks are not
          split into daily estimates.
        </p>
        {!!totals?.incomplete_reports && (
          <p className="report-help">
            Some reports have totals without a complete category breakdown.
          </p>
        )}
      </section>
      <div className="report-tabs" role="tablist" aria-label="Report views">
        {tabs.map(([id, label], index) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)}
            onKeyDown={(e) => {
              let next = index;
              if (e.key === "ArrowRight") next = (index + 1) % tabs.length;
              else if (e.key === "ArrowLeft")
                next = (index + tabs.length - 1) % tabs.length;
              else if (e.key === "Home") next = 0;
              else if (e.key === "End") next = tabs.length - 1;
              else return;
              e.preventDefault();
              setTab(tabs[next][0]);
              document.getElementById(`tab-${tabs[next][0]}`)?.focus();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <section
        className="report-panel"
        role="tabpanel"
        id={`panel-${tab}`}
        aria-labelledby={`tab-${tab}`}
        tabIndex={0}
      >
        <div className="reports-toolbar">
          <h2>{tabs.find(([id]) => id === tab)?.[1]}</h2>
          <div className="report-downloads no-print">
            <label>
              Download{" "}
              <Select
                aria-label="Download scope"
                value={allReports ? "all" : "current"}
                onChange={(e) => setAllReports(e.target.value === "all")}
              >
                <option value="current">Current report</option>
                <option value="all">All reports</option>
              </Select>
            </label>
            <div className="export-bar">
              <a className="button secondary" href={download(exportCsv)}>
                <FileSpreadsheet size={16} /> CSV
              </a>
              <a className="button secondary" href={download(exportXls)}>
                <Table size={16} /> Spreadsheet
              </a>
              <a
                className="button secondary"
                href={download(exportPdf)}
                download
              >
                <FileText size={16} /> PDF
              </a>
            </div>
          </div>
        </div>
        {tab === "temples" && (
          <>
            <p className="report-help">
              Ranked by points for the selected period.
            </p>
            {ranked.length ? (
              <TableScroll>
                <table>
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Temple</th>
                      <th className="num">Points</th>
                      <th className="num">Books</th>
                      <th className="num">Sets</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ranked.map((r, i) => (
                      <tr key={r.temple_id}>
                        <td>{i + 1}</td>
                        <td className="primary-cell">
                          <Link href={`/temples/${r.temple_id}`}>
                            {r.temple_name}
                          </Link>
                          <small className="report-cell-note">
                            {r.country}
                            {r.incomplete_reports > 0
                              ? " · Category breakdown pending"
                              : ""}
                          </small>
                        </td>
                        <td className="num">{formatPoints(r.points)}</td>
                        <td className="num">{number(r.books)}</td>
                        <td className="num">{number(r.sets)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableScroll>
            ) : (
              <p className="chart-empty">
                No temple reports for these filters.
              </p>
            )}
          </>
        )}
        {tab === "weekly" && (
          <WeeklyReports
            key={`${start}-${end}-${scope}`}
            rows={dash?.weekly || []}
            week={week}
            onWeekChange={setWeek}
          />
        )}
        {tab === "monthly" && (
          <>
            <p className="report-help">
              Weekly totals are grouped into the month in which the reporting
              week ends.
            </p>
            <ReportTable
              columns={["Month", "Books", "Sets", "Points", "Reports"]}
              rows={[...(dash?.by_month || [])]
                .sort((a, b) => Number(b.points) - Number(a.points))
                .map((r) => [
                  monthLabel(r.month),
                  number(r.books),
                  number(r.sets),
                  formatPoints(r.points),
                  number(r.reports),
                ])}
              empty="No monthly reports for these filters."
            />
          </>
        )}
        {tab === "countries" && (
          <ReportTable
            columns={[
              "Country",
              "Temples",
              "Books",
              "Sets",
              "Points",
              "Reports",
            ]}
            rows={[...(dash?.by_country || [])]
              .sort((a, b) => Number(b.points) - Number(a.points))
              .map((r) => [
                r.country,
                number(r.temples),
                number(r.books),
                number(r.sets),
                formatPoints(r.points),
                number(r.reports),
              ])}
            empty="No country reports for these filters."
          />
        )}
        {tab === "daily" && (
          <>
            <p className="report-help">
              Only records with an actual distribution date appear here.
              Weekly-only submissions are excluded, so these figures may not
              match the summary totals. Dates are filtered by the actual
              distribution day.
            </p>
            <ReportTable
              columns={["Date", "Books", "Sets", "Points", "Reports"]}
              rows={[...days]
                .sort((a, b) => Number(b.points) - Number(a.points))
                .map((r) => [
                  dateLabel(String(r.day).slice(0, 10)),
                  number(r.books),
                  number(r.sets),
                  formatPoints(r.points),
                  number(r.reports),
                ])}
              empty="No daily records for these filters."
            />
          </>
        )}
      </section>
    </>
  );
}

function WeeklyReports({
  rows,
  week,
  onWeekChange,
}: {
  rows: Dashboard["weekly"];
  week: string;
  onWeekChange: (week: string) => void;
}) {
  const [page, setPage] = useState(0);
  const [expanded, setExpanded] = useState<string | null>(null);
  const weeks = [...new Set(rows.map((row) => row.week_start))]
    .sort()
    .reverse();
  const sorted = rows
    .filter((row) => !week || row.week_start === week)
    .sort(
      (a, b) =>
        Number(b.points) - Number(a.points) ||
        a.temple_name.localeCompare(b.temple_name),
    );
  const size = 10;
  const pages = Math.ceil(sorted.length / size);
  if (!sorted.length)
    return <p className="chart-empty">No weekly reports for these filters.</p>;
  return (
    <>
      <p className="report-help">
        Ranked by points. Open “Book details” to see the category breakdown.
        Downloads include all {number(sorted.length)} matching rows and their
        book details.
      </p>
      <label className="report-week-select">
        <span>Reporting week</span>
        <Select
          value={week}
          aria-label="Select reporting week"
          searchable
          onChange={(e) => {
            onWeekChange(e.target.value);
            setPage(0);
            setExpanded(null);
          }}
        >
          <option value="">All weeks</option>
          {weeks.map((date) => (
            <option key={date} value={date}>
              {dateLabel(date)} – {dateLabel(shiftDate(date, 0, 6))}
            </option>
          ))}
        </Select>
      </label>
      <TableScroll>
        <table className="weekly-report-table">
          <thead>
            <tr>
              <th>Temple / reporting week</th>
              <th className="num">Books</th>
              <th className="num">Sets</th>
              <th className="num">Points</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {sorted.slice(page * size, (page + 1) * size).map((r, i) => {
              const key = `${page}-${i}`;
              return (
                <Fragment key={key}>
                  <tr>
                    <td className="primary-cell">
                      {r.temple_name}
                      <small className="report-cell-note">
                        {dateLabel(r.week_start)} –{" "}
                        {dateLabel(shiftDate(r.week_start, 0, 6))}
                      </small>
                    </td>
                    <td className="num" data-label="Books">
                      {number(r.books)}
                    </td>
                    <td className="num" data-label="Sets">
                      {number(r.sets)}
                    </td>
                    <td className="num" data-label="Points">
                      {formatPoints(r.points)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="report-detail-button"
                        aria-expanded={expanded === key}
                        aria-controls={`weekly-detail-${key}`}
                        aria-label={`Book details for ${r.temple_name}, ${dateLabel(r.week_start)}`}
                        onClick={() =>
                          setExpanded(expanded === key ? null : key)
                        }
                      >
                        {expanded === key ? "Close details" : "Book details"}
                      </button>
                    </td>
                  </tr>
                  <tr
                    id={`weekly-detail-${key}`}
                    hidden={expanded !== key}
                    className="weekly-detail-row"
                  >
                    <td colSpan={5}>
                      <dl className="weekly-category-grid">
                        {weeklyCategories.map(([field, label]) => (
                          <div key={field}>
                            <dt>{label}</dt>
                            <dd>{number(r[field])}</dd>
                          </div>
                        ))}
                      </dl>
                      {r.pending > 0 && (
                        <p className="report-help">
                          {number(r.pending)} books awaiting a category
                          breakdown.
                        </p>
                      )}
                    </td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </TableScroll>
      <nav className="report-pagination" aria-label="Weekly report pages">
        <span>
          {page * size + 1}–{Math.min((page + 1) * size, sorted.length)} of{" "}
          {number(sorted.length)} reports
        </span>
        <div>
          <button
            className="button secondary"
            type="button"
            disabled={page === 0}
            onClick={() => {
              setPage(page - 1);
              setExpanded(null);
            }}
          >
            Previous
          </button>
          <button
            className="button secondary"
            type="button"
            disabled={page + 1 >= pages}
            onClick={() => {
              setPage(page + 1);
              setExpanded(null);
            }}
          >
            Next
          </button>
        </div>
      </nav>
    </>
  );
}

function ReportTable({
  columns,
  rows,
  empty,
}: {
  columns: string[];
  rows: string[][];
  empty: string;
}) {
  if (!rows.length) return <p className="chart-empty">{empty}</p>;
  return (
    <TableScroll>
      <table>
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th key={c} className={i ? "num" : undefined}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className={j ? "num" : "primary-cell"}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </TableScroll>
  );
}
