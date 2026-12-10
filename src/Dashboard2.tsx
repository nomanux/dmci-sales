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
 * Units and parking on hold; "My Unit Hold Status" (the seller's own holds by
 * status); "My Sales Groups" (the seller's position and holds in each sales group
 * he belongs to, with small in-cell bars; clicking a status highlights its column);
 * the Commission Registry on the right. Fits one screen without scrolling.
 */



const [QUALIFIED, POSTED, RELEASED, COMPLIANCE] = QUALIFIED_COMMISSION;

function greeting(now = new Date()) {
  const h = now.getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function KpiCard({
  icon: Icon,
  label,
  value,
  accent,
  children,
}: {
  icon: (props: IconProps) => React.JSX.Element;
  label: string;
  value: string;
  accent?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`relative flex min-w-0 flex-col gap-1.5 overflow-hidden rounded-2xl px-4 py-2.5 ${
        accent ? "bg-gradient-to-br from-primary-600 to-primary-500 text-white" : "border border-gray-200 bg-white"
      }`}
    >
      {accent && <span className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/10" aria-hidden />}
      <span className="relative flex items-center gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            accent ? "bg-white/15 text-white ring-1 ring-white/25" : "bg-[#eef4ff] text-primary-500"
          }`}
        >
          <Icon className="h-5 w-5" />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className={`truncate text-xs font-medium ${accent ? "text-white/80" : "text-gray-600"}`}>{label}</span>
          <span className={`text-2xl font-bold leading-tight tabular-nums ${accent ? "text-white" : "text-gray-900"}`}>{value}</span>
        </span>
      </span>
      <span className="relative flex min-h-[18px] items-center">{children}</span>
    </div>
  );
}

/** Largest single cell in the sales group table, so the in-cell bars share one scale. */
const CELL_MAX = Math.max(1, ...SALES_GROUP_ROWS.flatMap((r) => STATUSES.map((s) => r.counts[s.key])));

/** A count with a small bar behind it, sized against the largest cell in the table. */
function CellBar({ value, color }: { value: number; color: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="w-6 text-right tabular-nums">{value}</span>
      <span className="h-1.5 w-14 overflow-hidden rounded-full bg-gray-100" aria-hidden>
        <span className="block h-full rounded-full" style={{ width: `${Math.round((value / CELL_MAX) * 100)}%`, backgroundColor: color }} />
      </span>
    </span>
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
  const [focus, setFocus] = useState<HoldStatus | null>(null);
  const cell = "px-3 py-[8px]";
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
          {/* Units and parking on hold */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <KpiCard icon={BuildingIcon} label="Units on hold" value={fmt(HELD_UNITS)}>
              <span className="text-xs text-gray-500">Units currently on hold</span>
            </KpiCard>
            <KpiCard icon={CarIcon} label="Parking slots on hold" value={fmt(HELD_PARKING)}>
              <span className="text-xs text-gray-500">Parking slots currently on hold</span>
            </KpiCard>
          </section>

          {/* 1. The seller's own holds by status. */}
          <Panel
            title="My Unit Hold Status"
            aside={
              focus ? (
                <FilterChip label={STATUSES.find((s) => s.key === focus)!.label} onClear={() => setFocus(null)} />
              ) : (
                <span className="text-xs text-gray-500">Your unit holds by current hold status. Click a status to highlight it below.</span>
              )
            }
          >
            <div className="grid grid-cols-5 gap-3">
              <div className="flex flex-col gap-1 rounded-xl bg-gray-50 px-3 py-2.5">
                <span className="text-xs font-medium text-gray-600">All my holds</span>
                <span className="text-2xl font-bold leading-none tabular-nums text-gray-900">{total}</span>
                <span className="text-[11px] text-gray-500">every status</span>
              </div>
              {STATUSES.map((s) => {
                const on = focus === s.key;
                const share = total ? Math.round((counts[s.key] / total) * 100) : 0;
                return (
                  <button
                    key={s.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setFocus(on ? null : s.key)}
                    className={`relative flex cursor-pointer flex-col gap-1 overflow-hidden rounded-xl border px-3 py-2.5 text-left transition-colors ${
                      on ? "border-primary-300 bg-[#f5f8ff]" : "border-gray-100 bg-white hover:border-gray-300"
                    } ${focus && !on ? "opacity-50" : ""}`}
                  >
                    <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: s.color }} aria-hidden />
                    <span className="text-xs font-medium text-gray-600">{s.label}</span>
                    <span className="text-2xl font-bold leading-none tabular-nums text-gray-900">{counts[s.key]}</span>
                    <span className="text-[11px] text-gray-500">{share}% of my holds</span>
                  </button>
                );
              })}
            </div>
          </Panel>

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
                      <th key={s.key} scope="col" className={`${cell} font-medium ${colTone(s.key)}`}>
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
                        <td key={s.key} className={`${cell} ${colTone(s.key)}`}>
                          <CellBar value={r.counts[s.key]} color={s.color} />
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
                        <td key={s.key} className={`${cell} tabular-nums ${colTone(s.key)}`}>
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

/** One segment per advance: qualified in brand blue, the rest in amber. */
function AdvanceSegments({ qualified, notQualified }: { qualified: number; notQualified: number }) {
  const total = qualified + notQualified;
  return (
    <div className="flex h-7 gap-[3px]" role="img" aria-label={`${qualified} of ${total} advances qualified`}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`flex-1 rounded-[3px] ${i < qualified ? "bg-primary-500" : "bg-[#fedf89]"}`}
        />
      ))}
    </div>
  );
}

function AdvanceStat({ label, value, badge, tone }: { label: string; value: number; badge: string; tone: "ok" | "warn" }) {
  const ok = tone === "ok";
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-gray-100 bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      <span className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
        <span className={`h-2.5 w-2.5 rounded-[3px] ${ok ? "bg-primary-500" : "bg-[#fedf89]"}`} />
        {label}
      </span>
      <span className="flex items-end justify-between gap-2">
        <span className={`text-2xl font-bold leading-none tabular-nums ${ok ? "text-primary-500" : "text-[#b54708]"}`}>{value}</span>
        <span
          className={`whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${ok ? "bg-[#ecfdf3] text-[#067647]" : "bg-[#fffaeb] text-[#b54708]"}`}
        >
          {badge}
        </span>
      </span>
    </div>
  );
}

/** Qualified total, Posted, Released and For Compliance stages and the advance commission in one column. */
function CommissionRegistry() {
  const advanceTotal = ADVANCE.qualified + ADVANCE.notQualified;
  const advancePct = advanceTotal ? Math.round((ADVANCE.qualified / advanceTotal) * 100) : 0;
  return (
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

      <div className="flex flex-1 flex-col justify-between gap-3 rounded-xl border border-primary-50 bg-[linear-gradient(160deg,#f7f9ff_0%,#ffffff_100%)] p-3">
        <span className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-semibold text-gray-900">My Advance Commission</span>
          <GoButton label="Open" screen="advance-commission" />
        </span>
        <div className="flex items-end justify-between gap-2">
          <span className="flex items-baseline gap-1.5">
            <span className="text-[32px] font-bold leading-none tabular-nums text-gray-900">{ADVANCE.qualified}</span>
            <span className="text-sm font-medium text-gray-500">of {advanceTotal} qualified</span>
          </span>
          <span className="rounded-full bg-[#eef4ff] px-2 py-0.5 text-xs font-semibold tabular-nums text-primary-500">
            {advancePct}%
          </span>
        </div>
        <AdvanceSegments qualified={ADVANCE.qualified} notQualified={ADVANCE.notQualified} />
        <div className="grid grid-cols-2 gap-2">
          <AdvanceStat label="Qualified" value={ADVANCE.qualified} badge="Active Status" tone="ok" />
          <AdvanceStat label="Not qualified" value={ADVANCE.notQualified} badge="Pending Review" tone="warn" />
        </div>
      </div>
    </Panel>
  );
}
