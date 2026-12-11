import { useState, type ReactNode } from "react";
import { CURRENT_USER } from "./currentUser";
import { InfoIcon, XIcon } from "./icons";
import "./components/charts/charts.css";
import "./dashboardCharts.css";

/**
 * Shared data and parts for the seller dashboard (Dashboard.tsx), which fits
 * one screen without scrolling. Charts are
 * Liniqo Charts (src/components/charts), themed in dashboardCharts.css.
 * Sample values until the API is wired in.
 */

export const PERIOD = "Jan 1 – Aug 31, 2026";
export const SUPPORT_EMAIL = "salessupport@dmcihomes.com";

export const HELD_UNITS = 210;
export const HELD_PARKING = 19;

export type HoldStatus = "active" | "expired" | "closed" | "cancelled";

/** Order and colours match the Liniqo series --c1…--c4 in dashboardCharts.css. */
export const STATUSES: { key: HoldStatus; label: string; color: string }[] = [
  { key: "active", label: "Active", color: "#07389d" },
  { key: "expired", label: "Expired", color: "#9ca3af" },
  { key: "closed", label: "Closed", color: "#6293f8" },
  { key: "cancelled", label: "Cancelled", color: "#041e53" },
];

export interface SalesGroupRow {
  salesGroup: string;
  /** Short name for chart axes. */
  short: string;
  position: string;
  division: string;
  counts: Record<HoldStatus, number>;
}

export const SALES_GROUP_ROWS: SalesGroupRow[] = [
  { salesGroup: "SG North 1", short: "North 1", position: "Seller", division: "Metro North", counts: { active: 14, expired: 16, closed: 11, cancelled: 15 } },
  { salesGroup: "SG North 2", short: "North 2", position: "Seller", division: "Metro North", counts: { active: 12, expired: 15, closed: 10, cancelled: 13 } },
  { salesGroup: "SG South 1", short: "South 1", position: "Property Advisor", division: "Metro South", counts: { active: 13, expired: 14, closed: 11, cancelled: 12 } },
  { salesGroup: "SG South 2", short: "South 2", position: "Seller", division: "Metro South", counts: { active: 11, expired: 15, closed: 9, cancelled: 13 } },
  { salesGroup: "SG Provincial", short: "Provincial", position: "Property Advisor", division: "Provincial", counts: { active: 13, expired: 14, closed: 11, cancelled: 13 } },
];

export const rowTotal = (r: SalesGroupRow) => STATUSES.reduce((n, s) => n + r.counts[s.key], 0);

/** Holds per status across all sales groups (the chart and the Overall Total row). */
export const STATUS_TOTALS: Record<HoldStatus, number> = Object.fromEntries(
  STATUSES.map((s) => [s.key, SALES_GROUP_ROWS.reduce((n, r) => n + r.counts[s.key], 0)]),
) as Record<HoldStatus, number>;

export const TOTAL_HOLDS = STATUSES.reduce((n, s) => n + STATUS_TOTALS[s.key], 0);

/** Liniqo data shapes. */
export const STATUS_CHART_DATA = STATUSES.map((s) => ({ label: s.label, value: STATUS_TOTALS[s.key] }));

export const QUALIFIED_COMMISSION = [
  { label: "Qualified for Commission", short: "Qualified", value: 1200 },
  { label: "Posted Commission", short: "Posted", value: 200 },
  { label: "Released Commission", short: "Released", value: 500 },
  { label: "For Compliance", short: "Compliance", value: 50 },
];

export const ADVANCE = { qualified: 15, notQualified: 10 };

export const fmt = (n: number) => n.toLocaleString("en-US");

// --- Shared parts -----------------------------------------------------------

/** Profile change notice under the top bar. */
export function ProfileNoticeBanner() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div role="note" className="flex h-8 shrink-0 items-center gap-3 bg-primary-600 px-3 text-white sm:px-5">
      <p className="flex flex-1 items-center justify-center gap-2 truncate text-xs sm:text-[13px]">
        <InfoIcon className="h-4 w-4 shrink-0" />
        <span className="truncate">
          For changes to your mobile number or email address, or any discrepancy in your profile details, please email Sales Management
          at{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-white hover:underline">
            {SUPPORT_EMAIL}
          </a>
          .
        </span>
      </p>
      <button
        type="button"
        aria-label="Dismiss notice"
        onClick={() => setOpen(false)}
        className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-white/20 p-0 text-white hover:bg-white/30"
      >
        <XIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/** Welcome line and the period the figures cover (shown once for the whole page). */
export function DashboardHeading() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-lg font-semibold text-gray-900">Welcome back, {CURRENT_USER.name}</h1>
      <span className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-[13px] text-gray-700">
        Summary for <b className="font-semibold text-gray-900">{PERIOD}</b>
      </span>
    </div>
  );
}

export function Card({ title, aside, children, className = "" }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`flex min-w-0 flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3 md:p-4 ${className}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-gray-900">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function StatusDot({ color }: { color: string }) {
  return <i aria-hidden className="inline-block h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: color }} />;
}

/** Compact Sales Group table; every exact number, rows ~32px. */
export function SalesGroupTable({ dense = false }: { dense?: boolean }) {
  const pad = dense ? "px-3 py-1.5" : "px-3 py-2";
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-[13px]">
        <thead>
          <tr className="bg-[#eef4ff] text-left text-gray-700">
            <th scope="col" className={`${pad} rounded-l-lg font-semibold`}>Sales Group</th>
            <th scope="col" className={`${pad} font-semibold`}>Position</th>
            <th scope="col" className={`${pad} font-semibold`}>Division</th>
            {STATUSES.map((s) => (
              <th key={s.key} scope="col" className={`${pad} text-right font-semibold`}>
                <span className="inline-flex items-center gap-1.5">
                  <StatusDot color={s.color} />
                  {s.label}
                </span>
              </th>
            ))}
            <th scope="col" className={`${pad} rounded-r-lg text-right font-semibold`}>Total</th>
          </tr>
        </thead>
        <tbody>
          {SALES_GROUP_ROWS.map((r) => (
            <tr key={r.salesGroup} className="border-b border-gray-100 text-gray-700">
              <td className={pad}>{r.salesGroup}</td>
              <td className={pad}>{r.position}</td>
              <td className={pad}>{r.division}</td>
              {STATUSES.map((s) => (
                <td key={s.key} className={`${pad} text-right tabular-nums`}>
                  {r.counts[s.key]}
                </td>
              ))}
              <td className={`${pad} text-right font-semibold tabular-nums text-gray-900`}>{rowTotal(r)}</td>
            </tr>
          ))}
          <tr className="border-t border-primary-100 font-semibold text-gray-900">
            <td className={pad} colSpan={3}>
              Overall Total
            </td>
            {STATUSES.map((s) => (
              <td key={s.key} className={`${pad} text-right tabular-nums`}>
                {STATUS_TOTALS[s.key]}
              </td>
            ))}
            <td className={`${pad} text-right tabular-nums`}>{TOTAL_HOLDS}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/** Advance commission: two compact tiles. */
export function AdvanceTiles() {
  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="flex flex-col gap-0.5 rounded-[10px] border border-primary-50 bg-[#eef4ff] px-3 py-2.5">
        <span className="flex items-center justify-between gap-2">
          <span className="text-2xl font-bold tabular-nums text-primary-500">{ADVANCE.qualified}</span>
          <span className="rounded-full bg-[#067647] px-2 py-0.5 text-[11px] font-semibold text-white">Active Status</span>
        </span>
        <span className="text-[13px] text-gray-700">Qualified Commission</span>
      </div>
      <div className="flex flex-col gap-0.5 rounded-[10px] border border-gray-200 bg-white px-3 py-2.5">
        <span className="flex items-center justify-between gap-2">
          <span className="text-2xl font-bold tabular-nums text-primary-500">{ADVANCE.notQualified}</span>
          <span className="rounded-full bg-[#b54708] px-2 py-0.5 text-[11px] font-semibold text-white">Pending Review</span>
        </span>
        <span className="text-[13px] text-gray-700">Not Qualified Commission</span>
      </div>
    </div>
  );
}
