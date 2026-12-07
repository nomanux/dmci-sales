import { useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";
import AdminLayout from "./AdminLayout";
import Badge from "./Badge";
import ListHeader from "./ListHeader";
import TablePagination from "./TablePagination";
import UnderlineTabs from "./UnderlineTabs";
import TurnoverDrawer from "./TurnoverDrawer";
import type { DocsTrack } from "./docsInData";
import { formatDate } from "./dates";
import { LEASE_TRACK_LABEL, LEASE_TRACK_TONE, saveTurnover, useTurnovers, type Turnover } from "./leaseData";

/**
 * Turnover Schedule list at /mydmci/admin/turnover. Set date / Edit open the
 * turnover date drawer.
 * Figma: DMCI-SID-Portal, "Turnover Schedule" 163988:138906.
 */

/** Signed-in admin, until real sign-in is wired in. */
const STAFF = "Olivia Rhye";

type TabKey = "all" | DocsTrack;

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "rto", label: "RTO" },
  { key: "dmci", label: "Leasing: DMCI owned" },
  { key: "non-dmci", label: "Leasing: non-DMCI owned" },
];

const COLUMNS = ["Application", "Client", "Type", "Unit", "Contract", "Clearance", "Turnover date", "Status"];

const th = "h-11 border-0 border-b border-solid border-[#e9eaeb] bg-[#fafafa] px-5 text-left text-xs font-semibold leading-[18px] text-[#717680]";
const cell = "h-11 border-0 border-b border-solid border-[#e9eaeb] px-5 text-sm leading-5 whitespace-nowrap";

function matches(row: Turnover, query: string) {
  if (!query) return true;
  const q = query.toLowerCase();
  return [row.tisNo, row.client, row.unit, row.contractNo].some((v) => v.toLowerCase().includes(q));
}

export default function TurnoverSchedulePage() {
  const turnovers = useTurnovers();
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [openTis, setOpenTis] = useState<string | null>(null);

  const searched = useMemo(() => turnovers.filter((row) => matches(row, query.trim())), [turnovers, query]);
  const counts = useMemo(() => {
    const c: Record<TabKey, number> = { all: searched.length, rto: 0, dmci: 0, "non-dmci": 0 };
    for (const row of searched) c[row.track] += 1;
    return c;
  }, [searched]);
  const rows = tab === "all" ? searched : searched.filter((row) => row.track === tab);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const open = turnovers.find((t) => t.tisNo === openTis);

  return (
    <AdminLayout active="turnover" breadcrumb={["Dashboard", "Turnover Schedule"]}>
      <div className="flex flex-col gap-4 px-6 pb-6 pt-4">
        <ListHeader
          title="Turnover Schedule"
          count={turnovers.length}
          query={query}
          onQueryChange={(q) => {
            setQuery(q);
            setPage(1);
          }}
          exportable
        />

        <div className="overflow-hidden rounded-xl border border-solid border-[#e9eaeb] bg-white">
          <UnderlineTabs
            label="Application type"
            tabs={TABS.map((t) => ({ ...t, badge: counts[t.key] }))}
            value={tab}
            onChange={(key) => {
              setTab(key);
              setPage(1);
            }}
          />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1312px] table-fixed border-collapse">
              <colgroup>
                {COLUMNS.map((c) => (
                  <col key={c} />
                ))}
                <col style={{ width: 91 }} />
              </colgroup>
              <thead>
                <tr>
                  {COLUMNS.map((c) => (
                    <th key={c} scope="col" className={th}>
                      {c}
                    </th>
                  ))}
                  <th scope="col" className={`${th} text-center`}>
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => {
                  const scheduled = row.date !== null;
                  // PCG sets the date only after DICD releases the Docs-in clearance.
                  const cleared = row.clearance === "Cleared";
                  return (
                    <tr key={row.tisNo} className="hover:bg-[#fafafa]">
                      <td className={`${cell} font-medium text-[#181d27]`}>{row.tisNo}</td>
                      <td className={`${cell} text-[#535862]`}>{row.client}</td>
                      <td className={cell}>
                        <Badge tone={LEASE_TRACK_TONE[row.track]}>{LEASE_TRACK_LABEL[row.track]}</Badge>
                      </td>
                      <td className={`${cell} text-[#535862]`}>{row.unit}</td>
                      <td className={cell}>
                        <Badge tone="success">Signed</Badge>
                      </td>
                      <td className={cell}>
                        <Badge tone={row.clearance === "Cleared" ? "success" : "warning"}>{row.clearance}</Badge>
                      </td>
                      <td className={`${cell} text-[#535862]`}>{row.date ? formatDate(row.date) : "Not set"}</td>
                      <td className={cell}>
                        <Badge tone={scheduled ? "info" : "gray"}>{scheduled ? "Scheduled" : "Not set"}</Badge>
                      </td>
                      <td className={`${cell} px-2 text-center`}>
                        <button
                          type="button"
                          aria-label={`${scheduled ? "Edit turnover date for" : "Set turnover date for"} ${row.tisNo}`}
                          disabled={!cleared}
                          title={cleared ? undefined : "Waiting for the Docs-in clearance from DICD"}
                          onClick={() => setOpenTis(row.tisNo)}
                          className="inline-flex h-8 cursor-pointer items-center rounded-lg border-0 bg-transparent px-3 py-2 text-xs font-medium leading-[18px] text-[#10398e] hover:bg-[#f5f8ff] disabled:cursor-not-allowed disabled:text-[#a4a7ae] disabled:hover:bg-transparent"
                        >
                          <span className="px-0.5">{scheduled ? "Edit" : "Set date"}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={COLUMNS.length + 1} className="px-5 py-12 text-center text-sm text-[#717680]">
                      No applications match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <TablePagination
            total={rows.length}
            page={currentPage}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <TurnoverDrawer
            key={open.tisNo}
            turnover={open}
            onClose={() => setOpenTis(null)}
            onSave={(values) => {
              saveTurnover(open.tisNo, values, STAFF);
              setOpenTis(null);
            }}
          />
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
