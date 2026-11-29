import { useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";
import AdminLayout from "./AdminLayout";
import Badge from "./Badge";
import ListHeader from "./ListHeader";
import TablePagination from "./TablePagination";
import UnderlineTabs from "./UnderlineTabs";
import LeaseContractDrawer from "./LeaseContractDrawer";
import type { DocsTrack } from "./docsInData";
import {
  CONTRACT_STATUS_TONE,
  LEASE_TRACK_LABEL,
  LEASE_TRACK_TONE,
  formatPhp,
  releaseContract,
  remindToSign,
  useLeaseContracts,
  type LeaseContract,
} from "./leaseData";

/**
 * Lease Contracts list at /mydmci/admin/lease-contracts. Open shows the
 * contract drawer.
 * Figma: DMCI-SID-Portal, "Lease Contracts" 163988:137899.
 */

type TabKey = "all" | DocsTrack;

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "rto", label: "RTO" },
  { key: "dmci", label: "Leasing: DMCI owned" },
  { key: "non-dmci", label: "Leasing: non-DMCI owned" },
];

const COLUMNS = ["Contract", "Application", "Client", "Type", "Unit", "Advance rental", "Status", "Billing"];

const th = "h-11 border-0 border-b border-solid border-[#e9eaeb] bg-[#fafafa] px-5 text-left text-xs font-semibold leading-[18px] text-[#717680]";
const cell = "h-11 border-0 border-b border-solid border-[#e9eaeb] px-5 text-sm leading-5 whitespace-nowrap";

function matches(row: LeaseContract, query: string) {
  if (!query) return true;
  const q = query.toLowerCase();
  return [row.contractNo, row.tisNo, row.client, row.unit].some((v) => v.toLowerCase().includes(q));
}

export default function LeaseContractsPage() {
  const contracts = useLeaseContracts();
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [openNo, setOpenNo] = useState<string | null>(null);

  const searched = useMemo(() => contracts.filter((row) => matches(row, query.trim())), [contracts, query]);
  const counts = useMemo(() => {
    const c: Record<TabKey, number> = { all: searched.length, rto: 0, dmci: 0, "non-dmci": 0 };
    for (const row of searched) c[row.track] += 1;
    return c;
  }, [searched]);
  const rows = tab === "all" ? searched : searched.filter((row) => row.track === tab);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const open = contracts.find((c) => c.contractNo === openNo);

  return (
    <AdminLayout active="lease-contracts" breadcrumb={["Dashboard", "Lease Contracts"]}>
      <div className="flex flex-col gap-4 px-6 pb-6 pt-4">
        <ListHeader
          title="Lease Contracts"
          count={contracts.length}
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
                {visible.map((row) => (
                  <tr key={row.contractNo} className="hover:bg-[#fafafa]">
                    <td className={`${cell} font-medium text-[#181d27]`}>{row.contractNo}</td>
                    <td className={`${cell} text-[#535862]`}>{row.tisNo}</td>
                    <td className={`${cell} text-[#535862]`}>{row.client}</td>
                    <td className={cell}>
                      <Badge tone={LEASE_TRACK_TONE[row.track]}>{LEASE_TRACK_LABEL[row.track]}</Badge>
                    </td>
                    <td className={`${cell} text-[#535862]`}>{row.unit}</td>
                    <td className={`${cell} text-[#535862]`}>{formatPhp(row.advanceRental)}</td>
                    <td className={cell}>
                      <Badge tone={CONTRACT_STATUS_TONE[row.status]}>{row.status}</Badge>
                    </td>
                    <td className={cell}>
                      <Badge tone="success">Generated</Badge>
                    </td>
                    <td className={`${cell} px-2 text-center`}>
                      <button
                        type="button"
                        aria-label={`Open ${row.contractNo}`}
                        onClick={() => setOpenNo(row.contractNo)}
                        className="inline-flex h-8 cursor-pointer items-center rounded-lg border-0 bg-transparent px-3 py-2 text-xs font-medium leading-[18px] text-[#10398e] hover:bg-[#f5f8ff]"
                      >
                        <span className="px-0.5">Open</span>
                      </button>
                    </td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={COLUMNS.length + 1} className="px-5 py-12 text-center text-sm text-[#717680]">
                      No contracts match your search.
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
          <LeaseContractDrawer
            key={open.contractNo}
            contract={open}
            onClose={() => setOpenNo(null)}
            onRelease={() => releaseContract(open.contractNo)}
            onRemind={() => remindToSign(open.contractNo)}
          />
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
