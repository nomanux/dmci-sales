import { useState } from "react";
import Layout from "./Layout";
import Button from "./Button";
import FilterBar, { type FilterField } from "./FilterBar";
import Pagination from "./Pagination";
import RowActionButton from "./RowActionButton";
import { EyeIcon, MinusCircleIcon, PlusIcon, SendIcon } from "./icons";
import { useNavigation } from "./NavigationContext";
import { INVITES as ROWS, INVITE_STATUS_STYLES as STATUS_STYLES, type Invite, type InviteType } from "./invitesData";

/**
 * ClientInvitesList — "RTO & Leasing › Client Invites": the application links a
 * seller has sent to prospective lessees. Type is a filter (no tabs), as on the TIS list.
 * Figma: DMCI-SID-Portal, "Seller Portal_RTO & Leasing_Client Invites_All" 163723:75644.
 */

const TYPES: InviteType[] = ["RTO", "Leasing: DMCI owned", "Leasing: non-DMCI owned"];

/** Search Filters; Type ("" = all types) is the one that filters the table. */
const filters = (type: string, setType: (value: string) => void): FilterField[] => [
  { kind: "text", label: "Client Email", placeholder: "Enter client email" },
  { kind: "text", label: "Project or Unit", placeholder: "Enter project or unit" },
  {
    kind: "select",
    label: "Status",
    placeholder: "All Status",
    options: ["Active", "TIS Submitted", "Expired", "Unit Taken", "Cancelled"].map((s) => ({ value: s, label: s })),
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

export default function ClientInvitesList() {
  const { navigate } = useNavigation();
  const [type, setType] = useState("");
  // Bumped after Deactivate, which updates the invite in place.
  const [, setVersion] = useState(0);
  const deactivate = (row: Invite) => {
    row.status = "Cancelled";
    setVersion((v) => v + 1);
  };

  const rows = type ? ROWS.filter((r) => r.type === type) : ROWS;

  return (
    <Layout
      active="rto-leasing"
      activeSubItem="Client Invites"
      breadcrumb={[
        { label: "Dashboard", onClick: () => navigate({ screen: "dashboard" }) },
        { label: "RTO & Leasing" },
        { label: "Client Invites" },
      ]}
      orgBadge
    >
      <div className="flex h-full w-full flex-col">
        <div className="shrink-0 px-3 md:px-5 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h1 className="text-base font-semibold text-gray-900">Client Invites</h1>
              <p className="text-xs text-gray-600">{ROWS.length} invitation available.</p>
            </div>
            <Button variant="primary" size="sm" onClick={() => navigate({ screen: "create-invite" })}>
              <PlusIcon className="h-4 w-4" />
              Create Invite
            </Button>
          </div>
        </div>

        <div className="shrink-0 px-3 md:px-5 pb-3">
          {/* 5 columns: the four fields, then Reset/Search in the last slot of the same row. */}
          <FilterBar fields={filters(type, setType)} columns={5} />
        </div>

        <div className="flex min-h-0 flex-1 flex-col px-3 md:px-5 pb-3 pt-0">
          {/* pt-3: room above the header row (no tabs). */}
          <div className="card flex w-full flex-1 flex-col overflow-hidden pt-3">

            <div className="flex-1 min-h-0 overflow-auto">
              <table className="w-full min-w-[1240px] border-collapse" style={{ fontSize: "13px" }}>
                <thead className="table-head">
                  <tr className="text-left">
                    <th className="py-2 pl-4 pr-2 font-semibold">Client Email</th>
                    <th className="px-2 py-2 font-semibold">Type</th>
                    <th className="px-2 py-2 font-semibold">Project · Unit</th>
                    <th className="px-2 py-2 font-semibold">Lease rate / mo</th>
                    <th className="px-2 py-2 font-semibold">Sent</th>
                    <th className="px-2 py-2 font-semibold">Expires</th>
                    <th className="px-2 py-2 font-semibold">Status</th>
                    <th className="w-48 px-2 py-2 text-center font-semibold col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-b border-gray-100 text-gray-600 transition-colors hover:bg-primary-25/50">
                      <td className="py-1 pl-4 pr-2 font-medium text-gray-900">{row.email}</td>
                      <td className="px-2 py-1">
                        <span className="inline-flex whitespace-nowrap rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-xs text-gray-700">
                          {row.type}
                        </span>
                      </td>
                      <td className="px-2 py-1 font-medium text-gray-900">{row.unit}</td>
                      <td className="px-2 py-1">{row.leaseRate}</td>
                      <td className="whitespace-nowrap px-2 py-1">{row.sent}</td>
                      <td className="whitespace-nowrap px-2 py-1">{row.expires}</td>
                      <td className="px-2 py-1">
                        <span className={`inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[row.status]}`}>
                          {row.status}
                        </span>
                      </td>
                      <td className="px-2 py-1 col-actions">
                        <div className="flex items-center justify-center gap-1">
                          <RowActionButton
                            aria-label={`View invite for ${row.email}`}
                            onClick={() => navigate({ screen: "invite-details", itemId: row.id })}
                            icon={<EyeIcon className="h-6 w-6" />}
                            label="View"
                          />
                          <RowActionButton
                            aria-label={`Resend invite to ${row.email}`}
                            // Resend lives with the link and QR code on Invite Details.
                            onClick={() => navigate({ screen: "invite-details", itemId: row.id })}
                            icon={<SendIcon className="h-5 w-5" />}
                            label="Resend"
                          />
                          {/* Only a link that has not been used can be deactivated (Active or Expired). */}
                          <RowActionButton
                            aria-label={`Deactivate invite for ${row.email}`}
                            disabled={row.status !== "Active" && row.status !== "Expired"}
                            onClick={() => deactivate(row)}
                            icon={<MinusCircleIcon className="h-5 w-5" />}
                            label="Deactivate"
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
