import { useState } from "react";
import Layout from "./Layout";
import FilterBar, { type FilterField } from "./FilterBar";
import Pagination from "./Pagination";
import RowActionButton from "./RowActionButton";
import { EyeIcon } from "./icons";
import { useNavigation } from "./NavigationContext";
import { TIS_LIST, UNIT_STATUS_STYLES, type TisType } from "./tisData";

/**
 * TisList — "RTO & Leasing › TIS": every Tenant Information Sheet a client has
 * submitted, with the unit's status and current stage.
 * Figma: DMCI-SID-Portal, "Seller Portal_RTO & Leasing_TIS" 163916:81465.
 */

const TYPES: TisType[] = ["RTO", "Leasing: DMCI owned", "Leasing: non-DMCI owned"];

/** Search Filters; Type ("" = all types) is the one that filters the table. */
const filters = (type: string, setType: (value: string) => void): FilterField[] => [
  { kind: "text", label: "Client Name", placeholder: "Enter client name" },
  { kind: "text", label: "Project or Unit", placeholder: "Enter project or unit" },
  {
    kind: "select",
    label: "Unit Status",
    placeholder: "All Status",
    options: ["Hold for Lease", "For Lease", "Leased", "Maintenance"].map((s) => ({ value: s, label: s })),
  },
  {
    kind: "select",
    label: "Type",
    placeholder: "All Types",
    options: [{ value: "", label: "All Types" }, ...TYPES.map((t) => ({ value: t, label: t }))],
    value: type,
    onChange: setType,
  },
];

export default function TisList() {
  const { navigate } = useNavigation();
  const [type, setType] = useState("");
  const rows = type ? TIS_LIST.filter((r) => r.type === type) : TIS_LIST;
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
        <div className="shrink-0 px-3 md:px-5 py-3">
          <div className="flex flex-col gap-1">
            <h1 className="text-base font-semibold text-gray-900">TIS</h1>
            <p className="text-xs text-gray-600">{TIS_LIST.length} invitation available.</p>
          </div>
        </div>

        <div className="shrink-0 px-3 md:px-5 pb-3">
          {/* 5 columns: the four fields, then Reset/Search in the last slot of the same row. */}
          <FilterBar fields={filters(type, setType)} columns={5} />
        </div>

        <div className="flex min-h-0 flex-1 flex-col px-3 md:px-5 pb-3 pt-0">
          {/* pt-3: breathing room above the header row now that the tabs are gone. */}
          <div className="card flex w-full flex-1 flex-col overflow-hidden pt-3">
            <div className="flex-1 min-h-0 overflow-auto">
              <table className="w-full min-w-[1100px] border-collapse" style={{ fontSize: "13px" }}>
                <thead className="table-head">
                  <tr className="text-left">
                    <th className="py-2 pl-4 pr-2 font-semibold">TIS No.</th>
                    <th className="px-2 py-2 font-semibold">Client</th>
                    <th className="px-2 py-2 font-semibold">Type</th>
                    <th className="px-2 py-2 font-semibold">Project · Unit</th>
                    <th className="px-2 py-2 font-semibold">Unit Status</th>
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
