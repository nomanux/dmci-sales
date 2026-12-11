import { useState } from "react";
import Layout from "./Layout";
import {
  AnimatedAlertIcon,
  AnimatedBanknoteIcon,
  AnimatedBuildingIcon,
  AnimatedCarIcon,
  AnimatedCheckCircleIcon,
  AnimatedInfoIcon,
} from "./AnimatedHoldIcons";
import DashboardSwitch from "./DashboardSwitch";
import { useNavigation, type Screen } from "./NavigationContext";
import { CURRENT_USER } from "./currentUser";
import {
  ArrowRightIcon,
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
 * he belongs to);
 * the Commission Registry on the right. Fits one screen without scrolling.
 */



const [QUALIFIED, POSTED, RELEASED, COMPLIANCE] = QUALIFIED_COMMISSION;

function greeting(now = new Date()) {
  const h = now.getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

/**
 * Hold tile (display only; the icon animates on hover).
 * primary: the main figure (solid brand blue, largest number). secondary: a quieter white tile.
 */
function BentoStat({
  icon: Icon,
  label,
  value,
  note,
  primary = false,
  art,
  className = "",
}: {
  icon: (props: IconProps & { active?: boolean }) => React.JSX.Element;
  label: string;
  value: number;
  note: string;
  primary?: boolean;
  /** Optional Liniqo illustration shown faintly at the right of a white tile. */
  art?: string;
  className?: string;
}) {
  const [hover, setHover] = useState(false);
  return (
    <div
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      className={`group relative flex flex-col overflow-hidden rounded-2xl text-left transition-colors ${
        primary
          ? "justify-center gap-3 bg-gradient-to-br from-primary-600 to-primary-500 p-4 text-white"
          : "justify-center gap-3 border border-gray-200 bg-white p-4"
      } ${className}`}
    >
      {primary && (
        <>
          {/* Faint floor-plan grid, fading out to the left. */}
          <span
            className="pointer-events-none absolute inset-0"
            aria-hidden
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
              maskImage: "linear-gradient(to left, black 20%, transparent 85%)",
              WebkitMaskImage: "linear-gradient(to left, black 20%, transparent 85%)",
            }}
          />
          {/* Building skyline outline, bottom right. */}
          <svg className="pointer-events-none absolute bottom-0 right-3 h-[70%] w-auto text-white/15" viewBox="0 0 160 100" fill="none" aria-hidden>
            <path
              d="M0 100V62h18v38M18 100V40h22v60M40 100V18h26v82M66 100V48h16v52M82 100V30h24v70M106 100V56h18v44M124 100V36h22v64M146 100V70h14v30"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M46 26h4M56 26h4M46 36h4M56 36h4M46 46h4M56 46h4M46 56h4M56 56h4M46 66h4M56 66h4M88 38h4M96 38h4M88 48h4M96 48h4M88 58h4M96 58h4M130 44h4M138 44h4M130 54h4M138 54h4M24 48h4M32 48h4M24 58h4M32 58h4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </>
      )}
      {art && (
        <img
          src={art}
          alt=""
          aria-hidden
          className="pointer-events-none absolute bottom-0 -right-11 h-[85%] w-auto opacity-40 transition-transform duration-500 group-hover:-translate-x-1"
        />
      )}
      <span className="relative flex items-center gap-2.5">
        <span
          className={`flex shrink-0 items-center justify-center rounded-xl ${
            primary ? "h-9 w-9 bg-white/15 text-white ring-1 ring-white/25" : "h-8 w-8 bg-[#eef4ff] text-primary-500"
          }`}
        >
          <Icon className={primary ? "h-5 w-5" : "h-4 w-4"} active={hover} />
        </span>
        <span className={`min-w-0 flex-1 font-semibold ${primary ? "text-base text-white" : "text-base text-gray-800"}`}>{label}</span>
      </span>
      <span className="relative flex flex-col gap-1 pl-0.5">
        <span className={`font-bold leading-none tabular-nums ${primary ? "text-[38px] text-white" : "text-[32px] text-primary-500"}`}>{fmt(value)}</span>
        <span className={`text-xs ${primary ? "text-white/75" : "text-gray-500"}`}>{note}</span>
      </span>
    </div>
  );
}

/** Vertical column chart with a number scale on the left (0 to a rounded top value), count above each column. */
function TrackBars({ data, focus }: { data: { key: HoldStatus; label: string; value: number; color: string }[]; focus: HoldStatus | null }) {
  const top = Math.max(20, Math.ceil(Math.max(...data.map((d) => d.value)) / 20) * 20);
  const ticks = Array.from({ length: top / 20 + 1 }, (_, i) => i * 20);
  return (
    <div className="flex h-full min-h-[170px] flex-col gap-1.5" role="img" aria-label={data.map((d) => `${d.label} ${d.value}`).join(", ")}>
      <div className="flex flex-1 gap-2 pt-5">
        {/* Scale */}
        <div className="relative w-6 shrink-0">
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 translate-y-1/2 text-[11px] tabular-nums text-gray-500" style={{ bottom: `${(t / top) * 100}%` }}>
              {t}
            </span>
          ))}
        </div>
        {/* Plot */}
        <div className="relative flex-1 border-b border-primary-300">
          {ticks.slice(1).map((t) => (
            <span key={t} className="absolute inset-x-0 border-t border-dashed border-gray-200" style={{ bottom: `${(t / top) * 100}%` }} aria-hidden />
          ))}
          <div className="absolute inset-0 flex items-end gap-4 px-3">
            {data.map((d) => (
              <div key={d.key} className={`flex h-full flex-1 items-end justify-center transition-opacity ${focus && focus !== d.key ? "opacity-40" : ""}`}>
                <span className="relative w-full max-w-[48px] rounded-t-md" style={{ height: `${(d.value / top) * 100}%`, backgroundColor: d.color }}>
                  <span className="absolute inset-x-0 -top-5 text-center text-xs font-semibold tabular-nums text-gray-800">{d.value}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Status names under the columns */}
      <div className="flex gap-4 pl-11 pr-3">
        {data.map((d) => (
          <span key={d.key} className={`flex-1 text-center text-xs text-gray-600 transition-opacity ${focus && focus !== d.key ? "opacity-40" : ""}`}>
            {d.label}
          </span>
        ))}
      </div>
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

/** Info icon with its tooltip text; it wobbles on hover. */
function InfoHint({ text }: { text: string }) {
  const [hover, setHover] = useState(false);
  return (
    <span
      title={text}
      aria-label={text}
      className="inline-flex cursor-help text-gray-400 transition-colors hover:text-primary-500"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <AnimatedInfoIcon className="h-4 w-4" active={hover} />
    </span>
  );
}

function Panel({
  title,
  subtitle,
  info,
  aside,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  info?: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`flex min-w-0 flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="flex items-center gap-1.5 text-lg font-semibold text-gray-900">
            {title}
            {info && (
              <InfoHint text={info} />
            )}
          </h2>
          {subtitle && <p className="text-[13px] text-gray-500">{subtitle}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

export default function Dashboard2() {
  // The distribution is the overall total; the table breaks it down by sales group.
  // Picking a group shows that group's share in the distribution.
  const [group, setGroup] = useState<string | null>(null);
  const row = SALES_GROUP_ROWS.find((r) => r.salesGroup === group) ?? null;
  const counts = row ? row.counts : STATUS_TOTALS;
  const total = row ? rowTotal(row) : TOTAL_HOLDS;
  const statusBars = STATUSES.map((st) => ({ key: st.key, label: st.label, value: counts[st.key], color: st.color }));
  const [focus, setFocus] = useState<HoldStatus | null>(null);
  const cell = "px-3 py-[11px]";
  /** Highlight the chosen status's column in the table; dim the others. */
  const colTone = (key: HoldStatus) => (focus ? (focus === key ? "bg-[#f5f8ff] text-gray-900" : "text-gray-400") : "");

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
          <section className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,30fr)_minmax(0,70fr)]">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:grid-rows-[1.25fr_1fr]">
              <BentoStat primary icon={AnimatedBuildingIcon} label="Units on Hold" value={HELD_UNITS} note="Total units currently on hold" />
              <BentoStat icon={AnimatedCarIcon} art="/illustrations/building-parking.svg" label="Parking Slots on Hold" value={HELD_PARKING} note="Total parking slots currently on hold" />
            </div>

            {/* One card for the seller's hold status: tiles by status and the bars. */}
            <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-lg font-semibold text-gray-900">Unit Hold Status Distribution</h2>
                  <p className="text-[13px] text-gray-500">Breakdown of unit holds by current hold status.</p>
                </div>
                <span className="flex flex-wrap items-center justify-end gap-2">
                  {row && <FilterChip label={row.salesGroup} onClear={() => setGroup(null)} />}
                  {focus && <FilterChip label={STATUSES.find((s) => s.key === focus)!.label} onClear={() => setFocus(null)} />}
                  <span className="text-sm text-gray-500">
                    <b className="text-lg font-bold tabular-nums text-gray-900">{total}</b> {row ? "holds in this group" : "holds in all statuses"}
                  </span>
                </span>
              </div>
              <div className="grid flex-1 grid-cols-1 items-stretch gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <div className="grid h-full grid-cols-2 grid-rows-2 gap-2">
                  {STATUSES.map((s) => {
                    const on = focus === s.key;
                    const share = total ? Math.round((counts[s.key] / total) * 100) : 0;
                    return (
                      <button
                        key={s.key}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setFocus(on ? null : s.key)}
                        className={`flex cursor-pointer flex-col justify-center gap-1 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                          on ? "border-primary-300 bg-[#f5f8ff]" : "border-gray-100 bg-gray-50 hover:border-gray-300"
                        } ${focus && !on ? "opacity-50" : ""}`}
                      >
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600">
                          <StatusDot color={s.color} />
                          {s.label}
                        </span>
                        <span className="text-[28px] font-bold leading-tight tabular-nums text-primary-500">{counts[s.key]}</span>
                        <span className="text-[11px] text-gray-500">{share}% of {row ? "group" : ""} holds</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex rounded-xl border border-primary-100 bg-[#f7f9ff] px-3 pb-3 pt-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">
                  <div className="flex-1">
                    <TrackBars data={statusBars} focus={focus} />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Where the seller stands in each sales group he is connected to. */}
          <Panel
            title="Unit Hold Summary by Sales Group"
            subtitle="Number of unit holds by status for each sales group. Click a group to see it in the distribution above."
            info="Shows unit hold counts by status across sales groups, positions, and divisions."
            className="flex-1"
          >
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-gray-200 text-left text-xs text-gray-500">
                    <th scope="col" className={`${cell} font-medium`}>Sales Group</th>
                    <th scope="col" className={`${cell} font-medium`}>Position</th>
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
                  {SALES_GROUP_ROWS.map((r) => {
                    const on = r.salesGroup === group;
                    return (
                      <tr
                        key={r.salesGroup}
                        onClick={() => setGroup(on ? null : r.salesGroup)}
                        className={`cursor-pointer border-b border-gray-100 text-gray-700 ${on ? "bg-[#eef4ff]" : "hover:bg-gray-50"}`}
                      >
                        <td className={`${cell} font-medium ${on ? "text-primary-500" : "text-gray-900"}`}>
                          <button
                            type="button"
                            aria-pressed={on}
                            onClick={(e) => {
                              e.stopPropagation();
                              setGroup(on ? null : r.salesGroup);
                            }}
                            className="cursor-pointer border-0 bg-transparent p-0 text-left text-[13px] font-medium text-inherit hover:underline"
                          >
                            {r.salesGroup}
                          </button>
                        </td>
                        <td className={cell}>{r.position}</td>
                        <td className={cell}>{r.division}</td>
                        {STATUSES.map((s) => (
                          <td key={s.key} className={`${cell} text-right tabular-nums ${colTone(s.key)}`}>
                            {r.counts[s.key]}
                          </td>
                        ))}
                        <td className={`${cell} text-right font-semibold tabular-nums text-gray-900`}>{rowTotal(r)}</td>
                      </tr>
                    );
                  })}
                  {SALES_GROUP_ROWS.length > 0 && (
                    <tr className={`font-semibold text-gray-900 ${row ? "" : "bg-[#f5f8ff]"}`}>
                      <td className={`${cell} rounded-l-lg`} colSpan={3}>
                        <span className="inline-flex items-center gap-1.5">
                          Overall Total
                          <InfoHint text="Combined unit hold totals across all sales groups, including every status." />
                          <span className="text-xs font-normal text-gray-500">· same as the distribution above</span>
                        </span>
                      </td>
                      {STATUSES.map((s) => (
                        <td key={s.key} className={`${cell} text-right tabular-nums ${colTone(s.key)}`}>
                          {STATUS_TOTALS[s.key]}
                        </td>
                      ))}
                      <td className={`${cell} rounded-r-lg text-right tabular-nums text-primary-500`}>{TOTAL_HOLDS}</td>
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

function GoButton({ label, screen }: { label: string; screen: Screen }) {
  const { navigate } = useNavigation();
  return (
    <button
      type="button"
      onClick={() => navigate({ screen })}
      className="group/go inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border-0 bg-transparent px-1.5 py-0.5 text-xs font-semibold text-primary-500 hover:bg-[#eef4ff]"
    >
      {label}
      <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover/go:translate-x-0.5" />
    </button>
  );
}

/** Section heading inside a card: a short brand-blue bar and bold text (as on the staging dashboard). */
function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-2 text-[15px] font-semibold text-gray-900">
      <span className="h-4 w-1 rounded-full bg-primary-500" aria-hidden />
      {children}
    </h3>
  );
}

/** One commission count as a list row; the whole row opens its list. `attention` marks the item the seller must act on. */
function CountRow({ label, value, screen, attention = false }: { label: string; value: number; screen: Screen; attention?: boolean }) {
  const { navigate } = useNavigation();
  const [hover, setHover] = useState(false);
  const Icon = attention ? AnimatedAlertIcon : AnimatedBanknoteIcon;
  return (
    <button
      type="button"
      onClick={() => navigate({ screen })}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      aria-label={`${label}: ${fmt(value)}. View list`}
      className="group flex w-full flex-1 cursor-pointer items-center gap-3 border-0 bg-transparent px-3 py-[11px] text-left transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-gray-50"
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-white ${
          attention ? "border-[#fedf89] text-[#b54708]" : "border-primary-200 text-primary-500"
        }`}
      >
        <Icon className="h-4 w-4" active={hover} />
      </span>
      <span className="min-w-0 flex-1 text-sm font-medium text-gray-800">{label}</span>
      <span className={`w-12 text-right text-lg font-bold tabular-nums ${attention ? "text-[#b54708]" : "text-primary-500"}`}>{fmt(value)}</span>
      <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-gray-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-primary-500" />
    </button>
  );
}

/** One advance count as a small card (staging tile style, stacked); the whole card opens its list. */
function CountCard({
  label,
  value,
  screen,
  attention = false,
  icon,
  badge,
}: {
  label: string;
  value: number;
  screen: Screen;
  attention?: boolean;
  icon?: (props: IconProps & { active?: boolean }) => React.JSX.Element;
  badge?: { text: string; tone: "ok" | "warn" };
}) {
  const { navigate } = useNavigation();
  const [hover, setHover] = useState(false);
  const Icon = icon ?? (attention ? AnimatedAlertIcon : AnimatedBanknoteIcon);
  const warn = attention || badge?.tone === "warn";
  return (
    <button
      type="button"
      onClick={() => navigate({ screen })}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      aria-label={`${label}: ${fmt(value)}. View list`}
      className={`group flex w-full cursor-pointer items-center gap-3 rounded-xl border px-3 py-6 text-left transition-colors ${
        badge?.tone === "ok"
          ? "border-primary-100 bg-[#eef4ff] hover:border-primary-300"
          : warn
            ? "border-[#fedf89] bg-[#fffaeb] hover:border-[#fdb022]"
            : "border-gray-200 bg-white hover:border-primary-300"
      }`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-white ${
          warn ? "border-[#fedf89] text-[#b54708]" : "border-primary-200 text-primary-500"
        }`}
      >
        <Icon className="h-[18px] w-[18px]" active={hover} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={`text-[26px] font-bold leading-none tabular-nums ${warn ? "text-[#b54708]" : "text-primary-500"}`}>{fmt(value)}</span>
        <span className="text-xs font-medium text-gray-600">{label}</span>
      </span>
      {badge && (
        <span
          className={`self-start whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold text-white ${
            badge.tone === "ok" ? "bg-[#17b26a]" : "bg-[#f79009]"
          }`}
        >
          {badge.text}
        </span>
      )}
    </button>
  );
}


/** Qualified total, Posted, Released and For Compliance stages and the advance commission in one column. */
function CommissionRegistry() {
  return (
    <Panel title="Commission Registry" subtitle={`Summary for ${PERIOD}`} className="flex-1">
      {/* Plain counts: no target or total behind them, so no bars. Each row opens its list. */}
      <div className="mt-2 flex flex-1 flex-col gap-6">
        <div className="flex flex-1 flex-col gap-2.5">
          <SectionHeading>Qualified Commission</SectionHeading>
          <div className="flex flex-1 flex-col divide-y divide-gray-100 rounded-xl border border-gray-100">
            <CountRow label="Qualified for Commission" value={QUALIFIED.value} screen="regular-commission" />
            <CountRow label="Posted Commission" value={POSTED.value} screen="regular-commission" />
            <CountRow label="Released Commission" value={RELEASED.value} screen="regular-commission" />
            <CountRow label="For Compliance" value={COMPLIANCE.value} screen="compliance" attention />
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="flex items-center justify-between gap-2">
            <SectionHeading>My Advance Commission</SectionHeading>
            <GoButton label="Open" screen="advance-commission" />
          </span>
          <div className="flex flex-1 flex-col gap-2">
            <CountCard
              label="Qualified Commission"
              value={ADVANCE.qualified}
              screen="advance-commission"
              icon={AnimatedCheckCircleIcon}
              badge={{ text: "Active Status", tone: "ok" }}
            />
            <CountCard
              label="Not Qualified Commission"
              value={ADVANCE.notQualified}
              screen="advance-commission"
              icon={AnimatedAlertIcon}
              badge={{ text: "Pending Review", tone: "warn" }}
            />
          </div>
        </div>
      </div>
    </Panel>
  );
}
