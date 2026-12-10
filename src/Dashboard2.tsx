import { useState } from "react";
import Layout from "./Layout";
import DashboardSwitch from "./DashboardSwitch";
import { useNavigation, type Screen } from "./NavigationContext";
import { CURRENT_USER } from "./currentUser";
import {
  ArrowRightIcon,
  BanknoteIcon,
  BuildingIcon,
  CarIcon,
  type IconProps,
} from "./icons";
import {
  ADVANCE,
  type HoldStatus,
  HELD_PARKING,
  HELD_UNITS,
  PERIOD,
  ProfileNoticeBanner,
  QUALIFIED_COMMISSION,
  SALES_GROUP_ROWS,
  STATUS_TOTALS,
  STATUSES,
  StatusDot,
  TOTAL_HOLDS,
  fmt,
  rowTotal,
} from "./dashboardShared";

/**
 * Dashboard 2 (/dashboard2) — a new design of the seller dashboard.
 * A bento block: units and parking on hold as small tiles beside one
 * "My Unit Hold Status" card (status tiles, clickable, and bars on a dotted track); "My Sales Groups" (the seller's position and holds in each sales group
 * he belongs to; clicking a status highlights its column);
 * the Commission Registry on the right. Fits one screen without scrolling.
 */



const [QUALIFIED, POSTED, RELEASED, COMPLIANCE] = QUALIFIED_COMMISSION;

function greeting(now = new Date()) {
  const h = now.getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

/** Small bento tile: icon, label, big number and a link to Unit Holding. */
function BentoStat({ icon: Icon, label, value, className = "" }: { icon: (props: IconProps) => React.JSX.Element; label: string; value: number; className?: string }) {
  return (
    <div className={`flex flex-col justify-between gap-2 rounded-2xl border border-gray-200 bg-white p-4 ${className}`}>
      <span className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eef4ff] text-primary-500">
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <span className="text-[13px] font-medium text-gray-600">{label}</span>
      </span>
      <span className="flex items-end justify-between gap-2">
        <span className="text-[30px] font-bold leading-none tabular-nums text-gray-900">{fmt(value)}</span>
        <GoButton label="View" screen="unit-holding" />
      </span>
    </div>
  );
}

function TrackBars({ data, focus }: { data: { key: HoldStatus; label: string; value: number; color: string }[]; focus: HoldStatus | null }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex flex-col gap-3.5" role="img" aria-label={data.map((d) => `${d.label} ${d.value}`).join(", ")}>
      {data.map((d) => (
        <div key={d.key} className={`flex items-center gap-3 transition-opacity ${focus && focus !== d.key ? "opacity-40" : ""}`}>
          <span className="w-20 shrink-0 text-right text-xs text-gray-600">{d.label}</span>
          <span
            className="relative h-6 flex-1 overflow-hidden rounded-r-md"
            style={{ backgroundColor: "#f3f4f6", backgroundImage: "radial-gradient(#d1d5db 0.8px, transparent 0.8px)", backgroundSize: "4px 4px" }}
          >
            <span className="absolute inset-y-0 left-0 rounded-r-md" style={{ width: `${(d.value / max) * 92}%`, backgroundColor: d.color }} />
          </span>
          <span className="w-8 shrink-0 text-xs font-semibold tabular-nums text-gray-800">{d.value}</span>
        </div>
      ))}
    </div>
  );
}

function FilterChip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#eef4ff] py-0.5 pl-2.5 pr-1 text-xs font-semibold text-primary-500">
      {label}
      <button
        type="button"
        aria-label={`Clear ${label}`}
        onClick={onClear}
        className="cursor-pointer rounded-full border-0 bg-transparent px-1 text-primary-500 hover:bg-white"
      >
        ×
      </button>
    </span>
  );
}

function Panel({ title, aside, children, className = "" }: { title: string; aside?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`flex min-w-0 flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export default function Dashboard2() {
  // The seller's own holds by status (personal; not filtered by sales group).
  const counts = STATUS_TOTALS;
  const total = TOTAL_HOLDS;
  const statusBars = STATUSES.map((st) => ({ key: st.key, label: st.label, value: counts[st.key], color: st.color }));
  const [focus, setFocus] = useState<HoldStatus | null>(null);
  const cell = "px-3 py-[11px]";
  /** Dim the other status columns while one status is highlighted. */
  const colTone = (key: HoldStatus) => (focus ? (focus === key ? "bg-[#f5f8ff] text-gray-900" : "opacity-40") : "");

  return (
    <Layout active="dashboard" breadcrumb={["Dashboard 2"]}>
      <ProfileNoticeBanner />
      <div className="flex w-full flex-col gap-3 px-5 py-3">
        {/* Greeting and switch */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-xl font-semibold text-gray-900">
              {greeting()}, {CURRENT_USER.name.split(" ")[0]}
            </h1>
            <p className="text-[13px] text-gray-600">Your unit holds and commission for {PERIOD}.</p>
          </div>
          <DashboardSwitch current="dashboard2" />
        </div>


        <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,2.25fr)_minmax(0,0.75fr)]">
          <div className="flex min-w-0 flex-col gap-3">
          {/* Bento: units and parking (small tiles) beside one hold status card. */}
          <section className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            <div className="grid grid-cols-2 gap-3 lg:col-span-3 lg:grid-cols-1">
              <BentoStat icon={BuildingIcon} label="Units on hold" value={HELD_UNITS} />
              <BentoStat icon={CarIcon} label="Parking slots on hold" value={HELD_PARKING} />
            </div>

            {/* One card for the seller's hold status: tiles by status and the bars. */}
            <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 lg:col-span-9">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-baseline gap-3">
                  <h2 className="text-base font-semibold text-gray-900">My Unit Hold Status</h2>
                  <span className="text-sm text-gray-500">
                    <b className="text-lg font-bold tabular-nums text-gray-900">{total}</b> holds in all statuses
                  </span>
                </span>
                {focus ? (
                  <FilterChip label={STATUSES.find((s) => s.key === focus)!.label} onClear={() => setFocus(null)} />
                ) : (
                  <span className="text-xs text-gray-500">Click a status to highlight it</span>
                )}
              </div>
              <div className="grid flex-1 grid-cols-1 items-center gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <div className="grid grid-cols-2 gap-2">
                  {STATUSES.map((s) => {
                    const on = focus === s.key;
                    const share = total ? Math.round((counts[s.key] / total) * 100) : 0;
                    return (
                      <button
                        key={s.key}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setFocus(on ? null : s.key)}
                        className={`flex cursor-pointer flex-col gap-0.5 rounded-xl border px-3 py-2 text-left transition-colors ${
                          on ? "border-primary-300 bg-[#f5f8ff]" : "border-gray-100 bg-gray-50 hover:border-gray-300"
                        } ${focus && !on ? "opacity-50" : ""}`}
                      >
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600">
                          <StatusDot color={s.color} />
                          {s.label}
                        </span>
                        <span className="text-xl font-bold leading-tight tabular-nums text-gray-900">{counts[s.key]}</span>
                        <span className="text-[11px] text-gray-500">{share}% of holds</span>
                      </button>
                    );
                  })}
                </div>
                <TrackBars data={statusBars} focus={focus} />
              </div>
            </div>
          </section>

          {/* 2. Where the seller stands in each sales group he is connected to. */}
          <Panel
            title="My Sales Groups"
            className="flex-1"
            aside={<span className="text-xs text-gray-500">Your position and unit holds in each sales group you belong to. Total includes all hold statuses.</span>}
          >
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-gray-200 text-left text-xs text-gray-500">
                    <th scope="col" className={`${cell} font-medium`}>Sales Group</th>
                    <th scope="col" className={`${cell} font-medium`}>My Position</th>
                    <th scope="col" className={`${cell} font-medium`}>Division</th>
                    {STATUSES.map((s) => (
                      <th key={s.key} scope="col" className={`${cell} text-right font-medium ${colTone(s.key)}`}>
                        <span className="inline-flex items-center gap-1.5">
                          <StatusDot color={s.color} />
                          {s.label}
                        </span>
                      </th>
                    ))}
                    <th scope="col" className={`${cell} text-right font-medium`}>Total Unit Holds</th>
                  </tr>
                </thead>
                <tbody>
                  {SALES_GROUP_ROWS.length === 0 && (
                    <tr>
                      <td colSpan={STATUSES.length + 4} className="px-5 py-10 text-center">
                        <p className="text-sm font-semibold text-gray-900">No Data</p>
                        <p className="text-xs text-gray-600">No holding grid data available</p>
                      </td>
                    </tr>
                  )}
                  {SALES_GROUP_ROWS.map((r) => (
                    <tr key={r.salesGroup} className="border-b border-gray-100 text-gray-700 hover:bg-gray-50">
                      <td className={`${cell} font-medium text-gray-900`}>{r.salesGroup}</td>
                      <td className={cell}>{r.position}</td>
                      <td className={cell}>{r.division}</td>
                      {STATUSES.map((s) => (
                        <td key={s.key} className={`${cell} text-right tabular-nums ${colTone(s.key)}`}>
                          {r.counts[s.key]}
                        </td>
                      ))}
                      <td className={`${cell} text-right font-semibold tabular-nums text-gray-900`}>{rowTotal(r)}</td>
                    </tr>
                  ))}
                  {SALES_GROUP_ROWS.length > 0 && (
                    <tr className="font-semibold text-gray-900">
                      <td className={cell} colSpan={3}>
                        Overall Total
                      </td>
                      {STATUSES.map((s) => (
                        <td key={s.key} className={`${cell} text-right tabular-nums ${colTone(s.key)}`}>
                          {STATUS_TOTALS[s.key]}
                        </td>
                      ))}
                      <td className={`${cell} text-right tabular-nums text-primary-500`}>{TOTAL_HOLDS}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Panel>
          </div>

          <CommissionRegistry />
        </div>
      </div>
    </Layout>
  );
}

// --- Commission Registry ---------------------------------------------------

/** Bars compare the stages with each other (the largest stage fills its bar); no link to the qualified total is assumed. */
const STAGE_MAX = Math.max(POSTED.value, RELEASED.value, COMPLIANCE.value);

function GoButton({ label, screen }: { label: string; screen: Screen }) {
  const { navigate } = useNavigation();
  return (
    <button
      type="button"
      onClick={() => navigate({ screen })}
      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border-0 bg-transparent px-1.5 py-0.5 text-xs font-semibold text-primary-500 hover:bg-[#eef4ff]"
    >
      {label}
      <ArrowRightIcon className="h-3.5 w-3.5" />
    </button>
  );
}

function StageBar({ label, value, color, action }: { label: string; value: number; color: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="flex items-center justify-between text-[13px]">
        <span className="inline-flex items-center gap-2 font-medium text-gray-700">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
          {label}
          {action}
        </span>
        <span className="text-[15px] font-bold tabular-nums text-gray-900">{fmt(value)}</span>
      </span>
      <span className="h-2 overflow-hidden rounded-full bg-[#eef1f6]" aria-hidden>
        <span
          className="block h-full rounded-full transition-[width] duration-700"
          style={{ width: `${Math.round((value / STAGE_MAX) * 100)}%`, backgroundColor: color }}
        />
      </span>
    </div>
  );
}

/** One row of the advance split: colour key, label, count and its status badge. */
function AdvanceRow({ label, value, badge, color, ok }: { label: string; value: number; badge: string; color: string; ok: boolean }) {
  return (
    <div className="flex items-center gap-2 py-2.5 text-[13px]">
      <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: color }} />
      <span className="flex-1 font-medium text-gray-700">{label}</span>
      <span
        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${ok ? "bg-[#ecfdf3] text-[#067647]" : "bg-[#fffaeb] text-[#b54708]"}`}
      >
        {badge}
      </span>
      <span className="w-7 text-right text-[15px] font-bold tabular-nums text-gray-900">{value}</span>
    </div>
  );
}

/** Qualified total, Posted, Released and For Compliance stages and the advance commission in one column. */
function CommissionRegistry() {
  const advanceTotal = ADVANCE.qualified + ADVANCE.notQualified;
  const advancePct = advanceTotal ? Math.round((ADVANCE.qualified / advanceTotal) * 100) : 0;
  return (
    <div className="flex min-w-0 flex-col gap-3">
    <Panel title="Commission Registry" aside={<GoButton label="View all" screen="regular-commission" />}>
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary-600 to-primary-500 px-4 py-3 text-white">
        <span className="pointer-events-none absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/10" aria-hidden />
        <span className="pointer-events-none absolute -bottom-10 right-10 h-20 w-20 rounded-full bg-white/5" aria-hidden />
        <span className="relative flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
            <BanknoteIcon className="h-5 w-5" />
          </span>
          <span className="flex flex-col">
            <span className="text-xs font-medium text-white/80">Qualified for Commission</span>
            <span className="text-[28px] font-bold leading-tight tabular-nums">{fmt(QUALIFIED.value)}</span>
          </span>
        </span>
      </div>

      <div className="flex flex-col gap-3 px-0.5">
        <StageBar label="Posted" value={POSTED.value} color="#6293f8" />
        <StageBar label="Released" value={RELEASED.value} color="#07389d" />
        <StageBar
          label="For Compliance"
          value={COMPLIANCE.value}
          color="#f79009"
          action={<GoButton label="Submit" screen="compliance" />}
        />
      </div>

    </Panel>

    {/* Separate card: the seller's advance commission. */}
    <Panel title="My Advance Commission" className="flex-1" aside={<GoButton label="Open" screen="advance-commission" />}>
      <div className="flex flex-1 flex-col gap-4">
        <div className="flex flex-1 flex-col justify-center gap-2">
          <span className="flex items-end justify-between gap-2">
            <span className="flex items-baseline gap-1.5">
              <span className="text-[40px] font-bold leading-none tabular-nums text-gray-900">{ADVANCE.qualified}</span>
              <span className="text-sm text-gray-500">of {advanceTotal} advances qualified</span>
            </span>
            <span className="rounded-full bg-[#eef4ff] px-2 py-0.5 text-xs font-semibold tabular-nums text-primary-500">{advancePct}%</span>
          </span>
          {/* One block per advance: qualified in blue, not qualified in amber. */}
          <span className="mt-1 flex h-12 gap-[3px]" role="img" aria-label={`${ADVANCE.qualified} of ${advanceTotal} advances qualified`}>
            {Array.from({ length: advanceTotal }, (_, i) => (
              <span key={i} className={`flex-1 rounded-[4px] ${i < ADVANCE.qualified ? "bg-primary-500" : "bg-[#fedf89]"}`} />
            ))}
          </span>
        </div>

        <div className="flex flex-col divide-y divide-gray-100 rounded-lg border border-gray-100 px-3">
          <AdvanceRow label="Qualified" value={ADVANCE.qualified} badge="Active Status" color="#07389d" ok />
          <AdvanceRow label="Not qualified" value={ADVANCE.notQualified} badge="Pending Review" color="#fedf89" ok={false} />
        </div>
      </div>
    </Panel>
    </div>
  );
}
