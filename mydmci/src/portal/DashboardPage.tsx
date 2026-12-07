import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import { PreviewDialog } from "../admin/DocumentsTab";
import PortalLayout from "./PortalLayout";
import { navigate } from "../router";
import { toIsoDate } from "../admin/dates";
import { formatDate, formatPhp, programLabel, useLesseeApplications, type PortalApplication } from "./portalData";
import { StatusPill, primaryButton, secondaryButton } from "./ui";
import building07 from "../assets/icons/building-07.svg";
import chevronDownWhite from "../assets/icons/chevron-down-white.svg";
import wallet from "../assets/icons/wallet-02-warning.svg";
import calendarBrand from "../assets/icons/calendar-check-01-brand.svg";
import buildingSuccess from "../assets/icons/building-07-success.svg";
import fileGray from "../assets/icons/file-02-gray.svg";
import homeSmile from "../assets/icons/home-smile.svg";
import receipt from "../assets/icons/receipt.svg";
import file02 from "../assets/icons/file-02-24.svg";
import file06 from "../assets/icons/file-06-24.svg";
import calendarCheck from "../assets/icons/calendar-check-01.svg";
import messageChat from "../assets/icons/message-chat-circle.svg";

/**
 * Lessee dashboard at /mydmci/dashboard: stats, the selected lease unit, its
 * contract, SOA and receipt, applications in progress and end-of-term options.
 * Figma: DMCI-SID-Portal, "13. Lessee dashboard" 163889:94288.
 *
 * Everything is worked out from the portal sample applications: a unit is
 * "active" once its application has finished every step.
 */

const USER_NAME = "John Doe";

function Stat({ icon, tint, label, value, caption }: { icon: string; tint: string; label: string; value: string; caption: string }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 rounded-xl border border-solid border-[#e9eaeb] bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg" style={{ background: tint }}>
          <img src={icon} alt="" width={20} height={20} className="block size-5" />
        </span>
        <span className="truncate text-sm leading-5 text-[#414651]">{label}</span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-2xl font-semibold leading-8 text-[#181d27]">{value}</span>
        <span className="truncate text-sm leading-5 text-[#414651]">{caption}</span>
      </div>
    </div>
  );
}

function Card({ icon, title, children }: { icon: string; title: string; children: ReactNode }) {
  return (
    <section className="flex w-full flex-col gap-4 rounded-xl border border-solid border-[#e9eaeb] bg-white p-5">
      <h2 className="m-0 flex items-center gap-2 text-lg font-semibold leading-7 text-[#181d27]">
        <img src={icon} alt="" width={20} height={20} className="block size-5" />
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Bordered box inside a card; `inner` stacks its content, `innerRow` lays it out in a row. */
const box = "flex rounded-[10px] border border-solid border-[#e9eaeb] p-4";
const inner = `${box} flex-col gap-3`;
const innerRow = `${box} flex-row items-center gap-4`;

function Field({ label, children, danger = false }: { label: string; children: ReactNode; danger?: boolean }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="whitespace-nowrap text-sm leading-5 text-[#535862]">{label}</span>
      <span className={`whitespace-nowrap text-base font-semibold leading-6 ${danger ? "text-[#d92d20]" : "text-[#181d27]"}`}>
        {children}
      </span>
    </div>
  );
}

/** Primary "Lease Units: Unit 1204 ▾" picker. */
function UnitPicker({ units, value, onChange }: { units: PortalApplication[]; value: string; onChange: (tisNo: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = units.find((u) => u.tisNo === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative flex items-center gap-2.5">
      <img src={building07} alt="" width={20} height={20} className="block size-5" />
      <span id="unit-picker-label" className="text-base font-medium leading-6 text-[#414651]">
        Lease Units:
      </span>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby="unit-picker-label unit-picker-value"
        disabled={units.length === 0}
        onClick={() => setOpen((o) => !o)}
        className={`${primaryButton} gap-1`}
      >
        <span id="unit-picker-value" className="px-0.5">
          {current?.unit ?? "No units"}
        </span>
        <img src={chevronDownWhite} alt="" width={20} height={20} className="block size-5" />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-labelledby="unit-picker-label"
          className="absolute right-0 top-full z-10 m-0 mt-1 min-w-[200px] list-none rounded-lg border border-solid border-[#e9eaeb] bg-white p-1 shadow-[0_12px_16px_-4px_rgba(10,13,18,0.08),0_4px_6px_-2px_rgba(10,13,18,0.03)]"
        >
          {units.map((u) => (
            <li key={u.tisNo} role="option" aria-selected={u.tisNo === value}>
              <button
                type="button"
                onClick={() => {
                  onChange(u.tisNo);
                  setOpen(false);
                }}
                className={`flex w-full cursor-pointer flex-col items-start rounded-md border-0 px-2.5 py-2 text-left text-sm leading-5 hover:bg-[#fafafa] ${
                  u.tisNo === value ? "bg-[#fafafa]" : "bg-transparent"
                }`}
              >
                <span className="font-semibold text-[#181d27]">
                  {u.project} · {u.unit}
                </span>
                <span className="text-[#535862]">{programLabel(u.track)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const applications = useLesseeApplications();
  const units = applications.filter((a) => a.step > 8 && a.lease);
  const inProgress = applications.filter((a) => a.step <= 8);
  const [selected, setSelected] = useState(units[0]?.tisNo ?? "");
  const [viewingReceipt, setViewingReceipt] = useState(false);
  const [renewNote, setRenewNote] = useState(false);

  const unit = units.find((u) => u.tisNo === selected) ?? units[0];
  const lease = unit?.lease;
  const nextBill = unit?.bills.find((b) => b.status !== "Paid");
  const renewalOpens = lease ? new Date(`${lease.end}T00:00:00`) : null;
  renewalOpens?.setDate(renewalOpens.getDate() - (unit?.track === "rto" ? 182 : 60));

  return (
    <PortalLayout active="dashboard" background="gray">
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="m-0 text-2xl font-semibold leading-8 text-[#181d27]">Welcome back, {USER_NAME}</h1>
            <p className="m-0 text-base leading-6 text-[#535862]">Here are your latest account updates and active lease units.</p>
          </div>
          <UnitPicker units={units} value={unit?.tisNo ?? ""} onChange={setSelected} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat
            icon={wallet}
            tint="#fef0c7"
            label={nextBill ? `Next bill · ${formatDate(nextBill.due)}` : "Next bill"}
            value={nextBill ? formatPhp(nextBill.amount) : "None"}
            caption="Monthly rent"
          />
          <Stat
            icon={calendarBrand}
            tint="#e8effe"
            label="Turnover date"
            value={lease ? formatDate(lease.turnover) : "Not set"}
            caption="Set by PCG or Leasing"
          />
          <Stat
            icon={buildingSuccess}
            tint="#dcfae6"
            label="Active lease units"
            value={String(units.length)}
            caption={unit ? programLabel(unit.track) : "No active leases"}
          />
          <Stat
            icon={fileGray}
            tint="#f5f5f5"
            label="Applications in progress"
            value={String(inProgress.length)}
            caption={inProgress.map((a) => a.tisNo).join(", ") || "None"}
          />
        </div>

        <div className="flex flex-col items-start gap-5 lg:flex-row">
          {/* Left column */}
          <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
            <Card icon={homeSmile} title="Lease Units">
              {unit && lease ? (
                <div className={inner}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold leading-7 text-[#181d27]">{unit.unit}</span>
                        <StatusPill tone="success">Leased</StatusPill>
                      </div>
                      <span className="text-sm leading-5 text-[#535862]">{programLabel(unit.track)}</span>
                    </div>
                    <button
                      type="button"
                      aria-label={`View ${unit.unit}`}
                      onClick={() => navigate(`applications/${unit.tisNo}`)}
                      className={secondaryButton}
                    >
                      View
                    </button>
                  </div>
                  <div className="flex gap-4">
                    <Field label="Lease start">{formatDate(lease.start)}</Field>
                    <Field label="Turnover date">{formatDate(lease.turnover)}</Field>
                  </div>
                </div>
              ) : (
                <p className="m-0 text-sm leading-5 text-[#535862]">No active lease units yet.</p>
              )}
            </Card>

            {lease && (
              <Card icon={receipt} title="Latest Official Receipt">
                <div className={inner}>
                  <div className="flex items-center gap-2">
                    <span className="text-sm leading-5 text-[#535862]">Receipt number</span>
                    <StatusPill tone={lease.receiptStatus === "Provisional" ? "warning" : "success"}>{lease.receiptStatus}</StatusPill>
                  </div>
                  <span className="text-xl font-bold leading-[30px] text-[#10398e]">{lease.receiptNo}</span>
                  {lease.receiptStatus === "Provisional" && (
                    <span className="text-sm leading-5 text-[#535862]">Replaced by the Official Receipt once issued.</span>
                  )}
                  <button type="button" onClick={() => setViewingReceipt(true)} className={`${primaryButton} w-full`}>
                    View
                  </button>
                </div>
              </Card>
            )}

            <Card icon={file02} title="Applications">
              {inProgress.length ? (
                inProgress.map((a) => (
                  <button
                    key={a.tisNo}
                    type="button"
                    onClick={() => navigate(`applications/${a.tisNo}`)}
                    className={`${innerRow} w-full cursor-pointer justify-between bg-white text-left hover:bg-[#fafafa]`}
                  >
                    <span className="flex flex-col items-start gap-0.5">
                      <span className="text-base font-semibold leading-6 text-[#181d27]">{a.tisNo}</span>
                      <span className="text-sm leading-5 text-[#535862]">{programLabel(a.track)}</span>
                    </span>
                    <StatusPill tone="warning">{a.stage}</StatusPill>
                  </button>
                ))
              ) : (
                <p className="m-0 text-sm leading-5 text-[#535862]">No applications in progress.</p>
              )}
            </Card>
          </div>

          {/* Right column */}
          <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
            {unit?.contract && (
              <Card icon={file06} title="Lease Contract">
                <div className={innerRow}>
                  <div className="flex min-w-0 flex-1 gap-4">
                    <Field label="Contract no.">{unit.contract.contractNo}</Field>
                    <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                      <span className="text-sm leading-5 text-[#535862]">Status</span>
                      <StatusPill tone={unit.contract.status === "Signed" ? "success" : "gray"}>{unit.contract.status}</StatusPill>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="View lease contract"
                    onClick={() => navigate(`applications/${unit.tisNo}/lease-contract`)}
                    className={secondaryButton}
                  >
                    View
                  </button>
                </div>
              </Card>
            )}

            {unit && (
              <Card icon={calendarCheck} title="Latest Statement of Account">
                <div className={inner}>
                  <div className="flex gap-4">
                    <Field label="Next bill due" danger={Boolean(nextBill)}>
                      {nextBill ? formatDate(nextBill.due) : "No bills due"}
                    </Field>
                    <Field label="Amount">{nextBill ? formatPhp(nextBill.amount) : "-"}</Field>
                  </div>
                  <button
                    type="button"
                    aria-label="View statement of account"
                    onClick={() => navigate(`applications/${unit.tisNo}/lease-contract`)}
                    className={`${primaryButton} w-full`}
                  >
                    View
                  </button>
                </div>
              </Card>
            )}

            {lease && renewalOpens && (
              <Card icon={calendarCheck} title="End of term">
                <div className={inner}>
                  <p className="m-0 text-sm leading-5 text-[#414651]">
                    Your renewal option appears 60 days before the term ends. For Rent-To-Own, options appear 6 months before and
                    include Convert to sale.
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <button type="button" onClick={() => setRenewNote(true)} className={primaryButton}>
                      Renew as lease
                    </button>
                    <button
                      type="button"
                      disabled={unit?.track !== "rto"}
                      onClick={() => setRenewNote(true)}
                      className="inline-flex h-9 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border border-solid border-[#316ce8] bg-white px-3 text-sm font-semibold leading-5 text-[#0a255c] shadow-[0_1px_2px_rgba(10,13,18,0.05)] hover:bg-[#f5f8ff] disabled:cursor-default disabled:border-[#e9eaeb] disabled:text-[#a4a7ae] disabled:hover:bg-white"
                    >
                      Convert to sale (RTO only)
                    </button>
                  </div>
                  {renewNote && (
                    <p role="status" className="m-0 text-sm leading-5 text-[#10398e]">
                      Your term ends {formatDate(lease.end)}. These options open on {formatDate(toIsoDate(renewalOpens))}.
                    </p>
                  )}
                </div>
              </Card>
            )}

            <Card icon={messageChat} title="Request Updates">
              <div className="flex flex-col items-center gap-3 rounded-[10px] border border-dashed border-[#e9eaeb] px-4 py-6 text-center">
                <span className="text-base font-semibold leading-6 text-[#181d27]">No requests yet</span>
                <span className="text-sm leading-5 text-[#535862]">Your billing and change requests appear here.</span>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {viewingReceipt && lease && (
          <PreviewDialog
            title={`Receipt ${lease.receiptNo}`}
            meta={<StatusPill tone={lease.receiptStatus === "Provisional" ? "warning" : "success"}>{lease.receiptStatus}</StatusPill>}
            onClose={() => setViewingReceipt(false)}
          />
        )}
      </AnimatePresence>
    </PortalLayout>
  );
}
