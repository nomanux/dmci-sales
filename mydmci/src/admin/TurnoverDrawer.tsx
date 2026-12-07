import { useId, useState, type ReactNode } from "react";
import Button from "@/Button";
import Badge from "./Badge";
import SideDrawer from "./SideDrawer";
import { LEASE_TRACK_LABEL, LEASE_TRACK_TONE, type Turnover } from "./leaseData";
import { formatDate } from "./dates";
import calendarIcon from "../assets/icons/calendar-20.svg";
import clockIcon from "../assets/icons/clock-rewind-20.svg";
import checkboxCheck from "../assets/icons/checkbox-check.svg";

/**
 * Set or edit the turnover (move-in) date for a signed lease.
 * Figma: DMCI-SID-Portal, "Turnover Schedule_Set_Drawer" 163988:138777 and
 * "Turnover Schedule_Edit_Drawer" 164044:136384.
 */

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-0.5">
      <dt className="text-xs leading-[18px] text-[#535862]">{label}</dt>
      <dd className="m-0 text-sm font-medium leading-5 text-[#181d27]">{children}</dd>
    </div>
  );
}

const inputBox =
  "relative flex items-center gap-2 rounded-lg border border-solid border-[#d5d7da] bg-white px-3 py-2 shadow-[0_1px_1px_rgba(10,13,18,0.05)] focus-within:border-[#2b68e5] focus-within:ring-4 focus-within:ring-[#1448b3]/10";
/** Native date/time input; the picker indicator covers the whole box so a click anywhere opens it. */
const nativeInput =
  "min-w-0 flex-1 border-0 bg-transparent p-0 font-sans text-base leading-6 text-[#181d27] outline-none [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0";

function Label({ htmlFor, children, required }: { htmlFor: string; children: string; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="flex items-start gap-0.5 text-sm font-medium leading-5 text-[#414651]">
      {children}
      {required && (
        <span className="text-[#10398e]" aria-hidden>
          *
        </span>
      )}
    </label>
  );
}

export default function TurnoverDrawer({
  turnover,
  onClose,
  onSave,
}: {
  turnover: Turnover;
  onClose: () => void;
  onSave: (values: Pick<Turnover, "date" | "time" | "remarks" | "showInPortal">) => void;
}) {
  const editing = turnover.date !== null;
  const [date, setDate] = useState(turnover.date ?? "");
  const [time, setTime] = useState(turnover.time ?? "10:00");
  const [remarks, setRemarks] = useState(turnover.remarks);
  const [showInPortal, setShowInPortal] = useState(turnover.showInPortal);
  const ids = { date: useId(), time: useId(), remarks: useId(), portal: useId() };
  const canSave = date !== "" && time !== "";

  return (
    <SideDrawer
      variant="panel"
      title={editing ? "Edit turnover date" : "Set turnover date"}
      badge={editing ? <Badge tone="info">Scheduled</Badge> : <Badge tone="gray">Not set</Badge>}
      subtitle={`${turnover.tisNo} · ${turnover.client} · ${turnover.unit}`}
      closeLabel="Close turnover date"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="sm" className="h-9 flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            className="h-9 flex-1"
            disabled={!canSave}
            onClick={() => onSave({ date, time, remarks: remarks.trim(), showInPortal })}
          >
            Save date
          </Button>
        </>
      }
    >
      <section className="flex flex-col gap-3">
        <h3 className="m-0 text-sm font-semibold leading-5 text-[#181d27]">Application details</h3>
        <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-3.5 rounded-[10px] border border-solid border-[#e9eaeb] bg-[#fafafa] px-4 py-3.5">
          <Field label="Client">{turnover.client}</Field>
          <Field label="Type">
            <Badge tone={LEASE_TRACK_TONE[turnover.track]}>{LEASE_TRACK_LABEL[turnover.track]}</Badge>
          </Field>
          <Field label="Unit">{turnover.unit}</Field>
          <Field label="Lease contract">{turnover.contractNo} · Signed</Field>
        </dl>
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="m-0 text-sm font-semibold leading-5 text-[#181d27]">Turnover date</h3>

        <div className="flex gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Label htmlFor={ids.date} required>
              Date
            </Label>
            <div className={inputBox}>
              <img src={calendarIcon} alt="" width={20} height={20} className="block size-5 shrink-0" />
              <input id={ids.date} type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={nativeInput} />
            </div>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Label htmlFor={ids.time} required>
              Time
            </Label>
            <div className={inputBox}>
              <img src={clockIcon} alt="" width={20} height={20} className="block size-5 shrink-0" />
              <input id={ids.time} type="time" required value={time} onChange={(e) => setTime(e.target.value)} className={nativeInput} />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={ids.remarks}>Remarks</Label>
          <textarea
            id={ids.remarks}
            rows={4}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Optional note for the client, for example where to meet"
            className="min-h-[148px] w-full resize-y rounded-lg border border-solid border-[#d5d7da] bg-white px-3.5 py-3 font-sans text-base leading-6 text-[#181d27] shadow-[0_1px_2px_rgba(10,13,18,0.05)] outline-none placeholder:text-[#717680] focus:border-[#2b68e5] focus:ring-4 focus:ring-[#1448b3]/10"
          />
        </div>

        <label htmlFor={ids.portal} className="flex cursor-pointer items-start gap-2 text-sm leading-5">
          <input
            id={ids.portal}
            type="checkbox"
            checked={showInPortal}
            onChange={(e) => setShowInPortal(e.target.checked)}
            className="peer sr-only"
          />
          <span
            aria-hidden
            className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded peer-focus-visible:ring-4 peer-focus-visible:ring-[#1448b3]/20 ${
              showInPortal ? "bg-[#10398e]" : "border border-solid border-[#d5d7da] bg-white"
            }`}
          >
            {showInPortal && <img src={checkboxCheck} alt="" width={12} height={12} className="block size-3" />}
          </span>
          <span className="flex flex-col">
            <span className="font-medium text-[#414651]">Show the date in the client portal</span>
            <span className="text-[#535862]">The client gets an email and in-app notice, and the date appears on their dashboard.</span>
          </span>
        </label>
      </section>

      {turnover.history.length > 0 && (
        <section className="flex flex-col gap-3">
          <h3 className="m-0 text-sm font-semibold leading-5 text-[#181d27]">Previous dates</h3>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {turnover.history.map((h) => (
              <li key={`${h.changedOn}-${h.date}-${h.time}`} className="flex flex-wrap items-center gap-x-2 text-sm leading-5 text-[#535862]">
                <span className="font-medium text-[#414651] line-through">
                  {formatDate(h.date)}
                  {h.time ? ` · ${h.time}` : ""}
                </span>
                <span>
                  changed by {h.changedBy} on {formatDate(h.changedOn)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </SideDrawer>
  );
}
