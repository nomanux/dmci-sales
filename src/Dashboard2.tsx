import { useState } from "react";
import Layout from "./Layout";
import DashboardSwitch from "./DashboardSwitch";
import { useNavigation, type Screen } from "./NavigationContext";
import { ProgressList, StackedColumnChart } from "./components/charts";
import { CURRENT_USER } from "./currentUser";
import {
  ArrowRightIcon,
  BanknoteIcon,
  BuildingIcon,
  CarIcon,
  LayersIcon,
  type IconProps,
} from "./icons";
import {
  ADVANCE,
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
 * A blue summary band; then the sales groups compared in a Liniqo stacked
 * column chart, the hold status (Liniqo block progress list) and advance commission;
 * then the Sales Group table, whose rows pick the group the hold status shows,
 * beside the commission journey. Fits one screen without scrolling.
 */

const ALL = "all";

const GROUP_COLUMNS = {
  labels: SALES_GROUP_ROWS.map((r) => r.short),
  series: STATUSES.map((s) => ({ name: s.label, values: SALES_GROUP_ROWS.map((r) => r.counts[s.key]) })),
};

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

/** All holds split by status, as one thin bar with the counts under it. */
function StatusSplit() {
  return (
    <span className="flex w-full flex-col gap-1">
      <span className="flex h-1.5 w-full gap-[2px] overflow-hidden rounded-full" aria-hidden>
        {STATUSES.map((s) => (
          <span key={s.key} style={{ flexGrow: STATUS_TOTALS[s.key], backgroundColor: s.color }} />
        ))}
      </span>
      <span className="flex justify-between text-[11px] text-gray-500">
        {STATUSES.map((s) => (
          <span key={s.key} className="tabular-nums">
            {s.label} <b className="font-semibold text-gray-800">{STATUS_TOTALS[s.key]}</b>
          </span>
        ))}
      </span>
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

function Legend() {
  return (
    <span className="flex flex-wrap items-center gap-3 text-xs text-gray-700">
      {STATUSES.map((s) => (
        <span key={s.key} className="inline-flex items-center gap-1.5">
          <StatusDot color={s.color} />
          {s.label}
        </span>
      ))}
    </span>
  );
}

export default function Dashboard2() {
  const [group, setGroup] = useState<string>(ALL);

  const row = SALES_GROUP_ROWS.find((r) => r.salesGroup === group) ?? null;
  const counts = row ? row.counts : STATUS_TOTALS;
  const total = row ? rowTotal(row) : TOTAL_HOLDS;
  // Block progress list: each status's share of holds, with its count in the label.
  const statusProgress = STATUSES.map((st) => ({
    label: `${st.label} · ${counts[st.key]} holds`,
    value: total ? Math.round((counts[st.key] / total) * 100) : 0,
  }));
  const cell = "px-3 py-[5px]";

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
          {/* KPI cards */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <KpiCard icon={BuildingIcon} label="Units on hold" value={fmt(HELD_UNITS)}>
              <span className="text-xs text-gray-500">Units currently on hold</span>
            </KpiCard>
            <KpiCard icon={CarIcon} label="Parking slots on hold" value={fmt(HELD_PARKING)}>
              <span className="text-xs text-gray-500">Parking slots currently on hold</span>
            </KpiCard>
            <KpiCard icon={LayersIcon} label="Total unit holds" value={fmt(TOTAL_HOLDS)}>
              <StatusSplit />
            </KpiCard>
          </section>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <Panel
            title="Hold Status"
            aside={
              <span className="inline-flex items-center gap-1 rounded-full bg-[#eef4ff] py-0.5 pl-2.5 pr-2.5 text-xs font-semibold text-primary-500">
                {row ? row.salesGroup : "All groups"}
                {row && (
                  <button
                    type="button"
                    aria-label="Show all groups"
                    onClick={() => setGroup(ALL)}
                    className="-mr-1 ml-0.5 cursor-pointer rounded-full border-0 bg-transparent px-1 text-primary-500 hover:bg-white"
                  >
                    ×
                  </button>
                )}
              </span>
            }
          >
            <div className="flex flex-1 items-center gap-5">
              <div className="flex w-32 shrink-0 flex-col gap-1 border-r border-gray-200 pr-5">
                <span className="text-xs font-medium text-gray-500">Total holds</span>
                <span className="text-4xl font-semibold leading-none tabular-nums text-gray-900">{total}</span>
                <span className="mt-2 text-xs font-medium text-gray-500">Active now</span>
                <span className="text-xl font-semibold leading-none tabular-nums text-primary-500">{counts.active}</span>
              </div>
              <div className="dmci-ch plist min-w-0 flex-1">
                <ProgressList data={statusProgress} colorful segments thick />
              </div>
            </div>
          </Panel>

          <Panel title="Unit Holds by Sales Group" aside={<Legend />}>
            <div className="dmci-ch no-lg" style={{ ["--chart-h" as string]: "178px" }}>
              <StackedColumnChart data={GROUP_COLUMNS} radius={2} totals />
            </div>
          </Panel>
        </div>


          <Panel
            title="Unit Hold Summary by Sales Group"
            aside={<span className="text-xs italic text-primary-600">Click a row to see its hold status. Totals include all hold statuses.</span>}
          >
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[#eef4ff] text-left text-gray-700">
                    <th scope="col" className={`${cell} rounded-l-lg font-semibold`}>Sales Group</th>
                    <th scope="col" className={`${cell} font-semibold`}>Position</th>
                    <th scope="col" className={`${cell} font-semibold`}>Division</th>
                    {STATUSES.map((s) => (
                      <th key={s.key} scope="col" className={`${cell} text-right font-semibold`}>
                        <span className="inline-flex items-center gap-1.5">
                          <StatusDot color={s.color} />
                          {s.label}
                        </span>
                      </th>
                    ))}
                    <th scope="col" className={`${cell} rounded-r-lg text-right font-semibold`}>Total</th>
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
                  {SALES_GROUP_ROWS.map((r) => {
                    const on = r.salesGroup === group;
                    return (
                      <tr key={r.salesGroup} className={`border-b border-gray-100 text-gray-700 ${on ? "bg-[#eef4ff]" : "hover:bg-gray-50"}`}>
                        <td className={cell}>
                          <button
                            type="button"
                            aria-pressed={on}
                            onClick={() => setGroup(on ? ALL : r.salesGroup)}
                            className={`cursor-pointer border-0 bg-transparent p-0 text-left text-[13px] ${on ? "font-semibold text-primary-500" : "text-gray-800 hover:text-primary-500 hover:underline"}`}
                          >
                            {r.salesGroup}
                          </button>
                        </td>
                        <td className={cell}>{r.position}</td>
                        <td className={cell}>{r.division}</td>
                        {STATUSES.map((s) => (
                          <td key={s.key} className={`${cell} text-right tabular-nums`}>
                            {r.counts[s.key]}
                          </td>
                        ))}
                        <td className={`${cell} text-right font-semibold tabular-nums text-gray-900`}>{rowTotal(r)}</td>
                      </tr>
                    );
                  })}
                  {SALES_GROUP_ROWS.length > 0 && (
                    <tr className="border-t border-primary-100 font-semibold text-gray-900">
                      <td className={cell} colSpan={3}>
                        Overall Total
                      </td>
                      {STATUSES.map((s) => (
                        <td key={s.key} className={`${cell} text-right tabular-nums`}>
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
