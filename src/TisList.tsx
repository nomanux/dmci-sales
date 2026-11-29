import { useState } from "react";
import Layout from "./Layout";
import FilterBar, { type FilterField } from "./FilterBar";
import Pagination from "./Pagination";
import RowActionButton from "./RowActionButton";
import { RecordTabs } from "./StatusBadge";
import { EyeIcon } from "./icons";
import { useNavigation } from "./NavigationContext";
import { PROGRESS_COLORS, STAGES, TIS_LIST, UNIT_STATUS_STYLES, type TisType } from "./tisData";

/**
 * TisList — "RTO & Leasing › TIS": every Tenant Information Sheet a client has
 * submitted, with the unit's status and how far the lease has come.
 * Figma: DMCI-SID-Portal, "Seller Portal_RTO & Leasing_TIS" 163916:81465.
 */

const FILTERS: FilterField[] = [
  { kind: "text", label: "Client Name", placeholder: "Enter client name" },
  { kind: "text", label: "Project or Unit", placeholder: "Enter project or unit" },
  {
    kind: "select",
    label: "Unit Status",
    placeholder: "All Status",
    options: ["Hold for Lease", "For Lease", "Leased", "Maintenance"].map((s) => ({ value: s, label: s })),
  },
];

const TAB_TYPES: (TisType | null)[] = [null, "RTO", "Leasing: DMCI owned", "Leasing: non-DMCI owned"];

const LEGEND = [
  { label: "Done", color: PROGRESS_COLORS.done },
  { label: "Current", color: PROGRESS_COLORS.current },
  { label: "Not Started", color: PROGRESS_COLORS.todo },
];

export default function TisList() {
  const { navigate } = useNavigation();
  const [tabIndex, setTabIndex] = useState(0);

  const count = (type: TisType | null) => (type ? TIS_LIST.filter((r) => r.type === type).length : TIS_LIST.length);
  const tabLabels = TAB_TYPES.map((type) => `${type ?? "All"} (${count(type)})`);
  const activeType = TAB_TYPES[tabIndex];
  const rows = activeType ? TIS_LIST.filter((r) => r.type === activeType) : TIS_LIST;
  const open = (tisNo: string) => navigate({ screen: "tis-details", itemId: tisNo });

  return (
    <Layout
      active="rto-leasing"
      activeSubItem="TIS"
      breadcrumb={[
        { label: "Dashboard", onClick: () => navigate({ screen: "dashboard" }) },
        { label: "RTO & Leasing" },
        { label: "TIS" },
      ]}
      orgBadge
    >
      <div className="flex h-full w-full flex-col">
        <div className="shrink-0 px-5 py-3">
          <div className="flex flex-col gap-1">
            <h1 className="text-base font-semibold text-gray-900">TIS</h1>
            <p className="text-xs text-gray-600">{TIS_LIST.length} invitation available.</p>
          </div>
        </div>

        <div className="shrink-0 px-5 pb-3">
          {/* 4 columns: the three fields, then Reset/Search in the last slot of the same row. */}
          <FilterBar fields={FILTERS} columns={4} />
        </div>

        <div className="flex min-h-0 flex-1 flex-col px-5 pb-3 pt-0">
          <div className="card flex w-full flex-1 flex-col overflow-hidden">
            <div className="pt-2">
              <RecordTabs tabs={tabLabels} active={tabLabels[tabIndex]} onChange={(t) => setTabIndex(tabLabels.indexOf(t))} />
            </div>

            {/* What the progress bars mean. */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-gray-100 px-4 py-2 text-xs text-gray-500">
              {LEGEND.map((l) => (
                <span key={l.label} className="flex items-center gap-1.5">
                  <span className={`h-1.5 w-4 rounded-sm ${l.color}`} />
                  {l.label}
                </span>
              ))}
              <span>Stages: TIS · RA · RF · Documents · Credit · Contract · Move-in</span>
            </div>

            <div className="flex-1 min-h-0 overflow-auto [scrollbar-gutter:stable]">
              <table className="w-full min-w-[1280px] border-collapse" style={{ fontSize: "13px" }}>
                <thead className="table-head">
                  <tr className="text-left">
                    <th className="py-2 pl-4 pr-2 font-semibold">TIS No.</th>
                    <th className="px-2 py-2 font-semibold">Client</th>
                    <th className="px-2 py-2 font-semibold">Type</th>
                    <th className="px-2 py-2 font-semibold">Project · Unit</th>
                    <th className="px-2 py-2 font-semibold">Unit Status</th>
                    <th className="px-2 py-2 font-semibold">Progress</th>
                    <th className="px-2 py-2 font-semibold">Current Stage</th>
                    <th className="px-2 py-2 font-semibold">Updated</th>
                    <th className="w-24 px-2 py-2 text-center font-semibold col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.tisNo} className="border-b border-gray-100 text-gray-600 transition-colors hover:bg-primary-25/50">
                      <td className="py-1 pl-4 pr-2 font-medium text-gray-900">{row.tisNo}</td>
                      <td className="px-2 py-1">{row.client}</td>
                      <td className="px-2 py-1">
                        <span className="inline-flex whitespace-nowrap rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-xs text-gray-700">
                          {row.type}
                        </span>
                      </td>
                      <td className="px-2 py-1 font-medium text-gray-900">{row.unit}</td>
                      <td className="px-2 py-1">
                        <span className={`inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium ${UNIT_STATUS_STYLES[row.unitStatus]}`}>
                          {row.unitStatus}
                        </span>
                      </td>
                      <td className="px-2 py-1">
                        <div
                          className="flex w-40 gap-1"
                          role="img"
                          aria-label={`${row.progress.filter((s) => s === "done").length} of ${STAGES.length} stages done`}
                        >
                          {row.progress.map((state, i) => (
                            <span key={i} className={`h-2 flex-1 rounded-sm ${PROGRESS_COLORS[state]}`} />
                          ))}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-2 py-1">{row.currentStage}</td>
                      <td className="whitespace-nowrap px-2 py-1">{row.updated}</td>
                      <td className="px-2 py-1 col-actions">
                        <div className="flex items-center justify-center">
                          <RowActionButton
                            aria-label={`View ${row.tisNo}`}
                            onClick={() => open(row.tisNo)}
                            icon={<EyeIcon className="h-6 w-6" />}
                            label="View"
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination total={85} />
          </div>
        </div>
      </div>
    </Layout>
  );
}
