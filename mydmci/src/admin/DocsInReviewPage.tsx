import { useMemo, useState } from "react";
import Button from "@/Button";
import AdminLayout from "./AdminLayout";
import Badge from "./Badge";
import UnderlineTabs from "./UnderlineTabs";
import { navigate } from "../router";
import {
  STATUS_TONE,
  TRACK_LABEL,
  TRACK_TONE,
  applicationStatus,
  useDocsInApplications,
  type DocsInApplication,
  type DocsTrack,
} from "./docsInData";
import { usePortalApplications, type PortalApplication } from "../portal/portalData";
import { sampleApp } from "./rtoData";
import searchLg from "../assets/icons/search-lg.svg";
import filterLines from "../assets/icons/filter-lines.svg";

/**
 * Docs-in Review list at /mydmci/admin/docs-in.
 * Figma: DMCI-SID-Portal, "Docs-in Review" 163993:107110.
 */

type TabKey = "all" | DocsTrack;

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "rto", label: "RTO" },
  { key: "dmci", label: "Leasing: DMCI owned" },
  { key: "non-dmci", label: "Leasing: non-DMCI owned" },
];

const COLUMNS: { label: string; width: number; center?: boolean }[] = [
  { label: "Application", width: 130 },
  { label: "Client", width: 220 },
  { label: "Type", width: 200 },
  { label: "Documents", width: 200 },
  { label: "Status", width: 200 },
  { label: "Original copies", width: 260 },
  { label: "Action", width: 78, center: true },
];

/**
 * Original copies verified so far, for applications past contract signing.
 * Documents status above covers only the review copies, so a row can read
 * Sufficient while paper originals are still missing.
 */
function originalsProgress(app: PortalApplication | undefined) {
  if (!app || app.account !== "developer" || !app.contract || app.originals.length === 0) return null;
  const files = app.originals.filter((o) => o.kind === "file");
  return { verified: files.filter((o) => o.status === "Received").length, total: files.length };
}

/** Why a row has no original copies yet, in place of a bare dash. */
function noOriginalsReason(tisNo: string, track: DocsTrack) {
  if (track === "non-dmci") return "Not used (enrolled)";
  const app = sampleApp(tisNo);
  if (app.deactivated) return "Application deactivated";
  return app.stage === "Contract" ? "Not started" : "After contract";
}

const cell = "h-11 border-0 border-b border-solid border-[#e9eaeb] px-5 text-sm leading-5 whitespace-nowrap";

function matches(row: DocsInApplication, query: string) {
  if (!query) return true;
  const q = query.toLowerCase();
  return row.tisNo.toLowerCase().includes(q) || row.client.toLowerCase().includes(q);
}

export default function DocsInReviewPage() {
  const applications = useDocsInApplications();
  const portal = usePortalApplications();
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");

  const searched = useMemo(() => applications.filter((row) => matches(row, query.trim())), [applications, query]);
  const counts = useMemo(() => {
    const c: Record<TabKey, number> = { all: searched.length, rto: 0, dmci: 0, "non-dmci": 0 };
    for (const row of searched) c[row.track] += 1;
    return c;
  }, [searched]);
  const rows = tab === "all" ? searched : searched.filter((row) => row.track === tab);

  return (
    <AdminLayout active="docs-in" breadcrumb={["Dashboard", "Docs-in Review"]}>
      <div className="flex flex-col gap-4 px-6 pb-6 pt-4">
        {/* Page header: title, count and actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col">
            <h1 className="m-0 text-xl font-semibold leading-[30px] text-[#181d27]">Docs-in Review</h1>
            <p className="m-0 text-xs leading-[18px] text-[#535862]">{applications.length} items are available</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex h-9 w-40 items-center gap-2 rounded-lg border border-solid border-[#d5d7da] bg-white px-3 shadow-[0_1px_2px_rgba(10,13,18,0.05)] focus-within:border-[#2b68e5]">
              <img src={searchLg} alt="" width={20} height={20} className="block size-5 shrink-0" />
              <span className="sr-only">Search applications</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm leading-5 text-[#181d27] outline-none placeholder:text-[#717680]"
              />
            </label>
            <Button variant="secondary" size="sm" className="h-9 gap-1 shadow-[0_1px_2px_rgba(10,13,18,0.05)]">
              <img src={filterLines} alt="" width={20} height={20} className="block size-5" />
              Filter
            </Button>
          </div>
        </div>

        {/* Table card */}
        <div className="overflow-hidden rounded-xl border border-solid border-[#e9eaeb] bg-white">
          <UnderlineTabs
            label="Application type"
            tabs={TABS.map((t) => ({ ...t, badge: counts[t.key] }))}
            value={tab}
            onChange={setTab}
          />

          <div className="p-3">
            <div className="overflow-x-auto rounded-xl border border-solid border-[#e9eaeb]">
              <table className="w-full min-w-[1288px] table-fixed border-collapse">
                <colgroup>
                  {COLUMNS.map((c) => (
                    <col key={c.label} style={{ width: c.width }} />
                  ))}
                </colgroup>
                <thead>
                  <tr>
                    {COLUMNS.map((c) => (
                      <th
                        key={c.label}
                        scope="col"
                        className={`h-11 border-0 border-b border-solid border-[#e9eaeb] bg-[#fafafa] px-5 text-xs font-semibold leading-[18px] text-[#717680] ${
                          c.center ? "text-center" : "text-left"
                        }`}
                      >
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const status = applicationStatus(row);
                    const originals = originalsProgress(portal.find((a) => a.tisNo === row.tisNo));
                    return (
                      <tr key={row.tisNo} className="hover:bg-[#fafafa] [&:last-child>td]:border-b-0">
                        <td className={`${cell} font-medium text-[#181d27]`}>{row.tisNo}</td>
                        <td className={`${cell} text-[#535862]`}>{row.client}</td>
                        <td className={cell}>
                          <Badge tone={TRACK_TONE[row.track]}>{TRACK_LABEL[row.track]}</Badge>
                        </td>
                        <td className={`${cell} text-[#535862]`}>{row.documents.length} documents</td>
                        <td className={cell}>
                          <Badge tone={STATUS_TONE[status]}>{status}</Badge>
                        </td>
                        <td className={cell}>
                          {originals ? (
                            <Badge tone={originals.verified === originals.total ? "success" : "warning"}>
                              {`${originals.verified} of ${originals.total} verified`}
                            </Badge>
                          ) : (
                            <span className="text-[#a4a7ae]">{noOriginalsReason(row.tisNo, row.track)}</span>
                          )}
                        </td>
                        <td className={`${cell} px-2 text-center`}>
                          <button
                            type="button"
                            aria-label={`Open ${row.tisNo}`}
                            onClick={() => navigate(`admin/docs-in/${row.tisNo}`)}
                            className="inline-flex h-8 cursor-pointer items-center rounded-lg border-0 bg-transparent px-3 py-2 text-xs font-medium leading-[18px] text-[#10398e] hover:bg-[#f5f8ff]"
                          >
                            <span className="px-0.5">Open</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={COLUMNS.length} className="px-5 py-12 text-center text-sm text-[#717680]">
                        No applications match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
