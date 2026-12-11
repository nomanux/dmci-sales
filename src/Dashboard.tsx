import { useState, type ReactNode } from "react";
import Layout from "./Layout";
import { AnimatedBuildingIcon, AnimatedCarIcon } from "./AnimatedHoldIcons";
import DashboardSwitch from "./DashboardSwitch";
import { CURRENT_USER } from "./currentUser";
import {
  AlertCircleIcon,
  BanknoteIcon,
  BuildingIcon,
  CheckCircleIcon,
  InfoIcon,
  XIcon,
  type IconProps,
} from "./icons";

/**
 * Dashboard — DMCI Homes Sales seller dashboard.
 * Source: Figma file NcMe5sSgPs65q3Ed2rV1Kv, node 174481:143328 ("Dashbboard v1").
 * Where Figma and the live site differ, the live wording wins: banner email,
 * the welcome line (the signed-in user, no subtitle), the advance commission
 * labels and the counts above the chart bars.
 * Sidebar navigation + topbar are shared via Layout.tsx.
 */

// --- Data (sample values until the API is wired in) ---------------------

/** Period the dashboard figures cover. */
const PERIOD = "Jan 1, 2026 – Aug 31, 2026";

const SUPPORT_EMAIL = "salessupport@dmcihomes.com";

type HoldStatus = "active" | "expired" | "closed" | "cancelled";

const STATUSES: { key: HoldStatus; label: string; color: string }[] = [
  { key: "active", label: "Active", color: "#0a4dd7" },
  { key: "expired", label: "Expired", color: "#9ca3af" },
  { key: "closed", label: "Closed", color: "#6293f8" },
  { key: "cancelled", label: "Cancelled", color: "#041e53" },
];

/** Colour of the "Total Unit holds" header dot. */
const TOTAL_COLOR = "#041e53";

const HELD_UNITS = 210;
const HELD_PARKING = 19;

const STATUS_TOTALS: Record<HoldStatus, number> = { active: 63, expired: 74, closed: 52, cancelled: 66 };

interface SalesGroupRow {
  salesGroup: string;
  position: string;
  division: string;
  counts: Record<HoldStatus, number>;
}

const SALES_GROUP_ROWS: SalesGroupRow[] = [
  { salesGroup: "SG North 1", position: "Seller", division: "Metro North", counts: { active: 14, expired: 16, closed: 11, cancelled: 15 } },
  { salesGroup: "SG North 2", position: "Seller", division: "Metro North", counts: { active: 12, expired: 15, closed: 10, cancelled: 13 } },
  { salesGroup: "SG South 1", position: "Property Advisor", division: "Metro South", counts: { active: 13, expired: 14, closed: 11, cancelled: 12 } },
  { salesGroup: "SG South 2", position: "Seller", division: "Metro South", counts: { active: 11, expired: 15, closed: 9, cancelled: 13 } },
  { salesGroup: "SG Provincial", position: "Property Advisor", division: "Provincial", counts: { active: 13, expired: 14, closed: 11, cancelled: 13 } },
];

const sumCounts = (counts: Record<HoldStatus, number>) => STATUSES.reduce((n, s) => n + counts[s.key], 0);

const QUALIFIED_COMMISSION_METRICS = [
  { label: "Qualified for Commission", value: "1200", icon: BanknoteIcon },
  { label: "Posted Commission", value: "200", icon: BanknoteIcon },
  { label: "Released Commission", value: "500", icon: BanknoteIcon },
  { label: "For Compliance", value: "50", icon: AlertCircleIcon },
];

const ADVANCE_COMMISSION_METRICS = [
  { label: "Qualified Commission", value: "12", icon: CheckCircleIcon, badge: "Active Status", badgeClass: "bg-success-500" },
  { label: "Not Qualified Commission", value: "12", icon: AlertCircleIcon, badge: "Pending Review", badgeClass: "bg-warning-500" },
];

// --- Small building blocks ---------------------------------------------

function FeaturedIcon({
  icon: Icon,
  size = 40,
  active,
}: {
  icon: (props: IconProps & { active?: boolean }) => React.JSX.Element;
  size?: number;
  /** For animated icons: true while the tile around it is hovered. */
  active?: boolean;
}) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-lg border bg-white text-primary-500 transition-colors duration-300 ${
        active ? "border-primary-400" : "border-primary-200"
      }`}
      style={{ width: size, height: size }}
    >
      <Icon className="h-1/2 w-1/2" active={active} />
    </div>
  );
}

/** Unit / parking tile; its animated icon plays while the tile is hovered. */
function HoldMetricTile({ icon, title, value, note }: { icon: (props: IconProps & { active?: boolean }) => React.JSX.Element; title: string; value: number; note: string }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      className="flex flex-1 items-start gap-6 rounded-xl border border-gray-100 bg-gray-50 p-5"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <FeaturedIcon icon={icon} size={42} active={hover} />
      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold text-primary-600">{title}</p>
        <p className="text-[30px] font-bold leading-[38px] text-primary-500">{value}</p>
        <p className="text-sm text-gray-600">{note}</p>
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-gray-700">
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}

/** Info icon with a dark tooltip on hover or keyboard focus. */
function InfoTip({ text, align = "center" }: { text: string; align?: "center" | "left" }) {
  return (
    <span className="group relative inline-flex">
      <button type="button" aria-label={text} className="inline-flex cursor-help border-0 bg-transparent p-0 text-gray-500">
        <InfoIcon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
      </button>
      <span
        role="tooltip"
        className={`pointer-events-none absolute bottom-full z-20 mb-2 w-max max-w-[260px] rounded-lg bg-gray-900 px-3 py-2 text-left text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 ${
          align === "center" ? "left-1/2 -translate-x-1/2" : "left-0"
        }`}
      >
        {text}
      </span>
    </span>
  );
}

function CardHeader({ title, subtitle, info }: { title: string; subtitle: string; info?: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center gap-2">
        <h2 className="text-base font-semibold text-gray-900 sm:text-lg">{title}</h2>
        {info && <InfoTip text={info} />}
      </div>
      <p className="text-sm text-gray-600">{subtitle}</p>
    </div>
  );
}

function SectionAccentHeading({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-stretch gap-2 sm:gap-3">
      <span className="w-1 shrink-0 rounded-sm bg-primary-500" />
      <h3 className="text-sm font-semibold text-gray-900 sm:text-base">{children}</h3>
    </div>
  );
}

/** Profile change notice under the top bar (Figma 174481:143363). */
function ProfileNoticeBanner() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div role="note" className="flex items-center gap-3 bg-primary-600 px-4 py-2 text-white sm:px-5">
      <p className="flex flex-1 items-start justify-center gap-2 text-center text-xs sm:text-sm">
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          For changes to your mobile number or email address, or for any discrepancy in your profile details, please email Sales
          Management at{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-white underline-offset-2 hover:underline">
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

/** Y axis that fits the data: 0-80 in steps of 10 for the sample, 0-4 when everything is 0. */
function axisFor(max: number) {
  if (max <= 0) return { top: 4, step: 1 };
  const step = max <= 8 ? 1 : Math.ceil(max / 8 / 5) * 5;
  return { top: Math.ceil(max / step) * step, step };
}

function StatusChart() {
  const values = STATUSES.map((s) => STATUS_TOTALS[s.key]);
  const { top, step } = axisFor(Math.max(...values));
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => top - i * step);

  return (
    <div className="flex flex-1 flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4 sm:rounded-xl sm:p-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-sm font-semibold text-gray-900 sm:text-base">Unit Hold Status Distribution</h3>
          <p className="text-sm text-gray-600">Breakdown of unit holds by current hold status.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 self-end text-xs sm:gap-6 sm:text-sm">
          {STATUSES.map((s) => (
            <LegendDot key={s.key} color={s.color} label={s.label} />
          ))}
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto" role="img" aria-label={STATUSES.map((s) => `${s.label} ${STATUS_TOTALS[s.key]}`).join(", ")}>
        <div className="flex h-[200px] w-6 flex-col justify-between text-right text-xs text-gray-600 sm:h-[225px]">
          {ticks.map((tick) => (
            <span key={tick} className="leading-none">
              {tick}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="relative h-[200px] sm:h-[225px]">
            {ticks.map((tick) => (
              <span
                key={tick}
                aria-hidden
                className="absolute inset-x-0 border-t border-gray-100"
                style={{ top: `${((top - tick) / top) * 100}%` }}
              />
            ))}
            <div className="absolute inset-0 flex items-end justify-around gap-2 sm:gap-4">
              {STATUSES.map((s) => {
                const value = STATUS_TOTALS[s.key];
                return (
                  <div key={s.key} className="flex h-full w-full flex-col items-center justify-end gap-1">
                    <span className="text-xs font-medium text-gray-700">{value}</span>
                    <div
                      className="w-full max-w-[50px] rounded-t-md"
                      style={{ height: `${(value / top) * 100}%`, backgroundColor: s.color }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-2 flex justify-around text-center text-xs text-gray-600">
            {STATUSES.map((s) => (
              <span key={s.key} className="w-full">
                {s.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SalesGroupTable() {
  const cell = "px-3 py-3 sm:px-5";
  const overall = STATUSES.map((s) => SALES_GROUP_ROWS.reduce((n, r) => n + r.counts[s.key], 0));
  const overallTotal = overall.reduce((a, b) => a + b, 0);

  return (
    <div className="relative w-full overflow-x-auto">
      <table className="w-full min-w-[900px] border-collapse text-sm">
        <thead>
          <tr className="bg-[#eef4ff] text-left text-gray-700">
            <th scope="col" className={`${cell} rounded-l-lg font-semibold`}>
              <span className="inline-flex items-center gap-2">
                <BuildingIcon className="h-4 w-4 text-gray-600" />
                Sales Group
              </span>
            </th>
            <th scope="col" className={`${cell} font-semibold`}>Position</th>
            <th scope="col" className={`${cell} font-semibold`}>Division</th>
            {STATUSES.map((s) => (
              <th key={s.key} scope="col" className={`${cell} text-center font-semibold`}>
                <LegendDot color={s.color} label={s.label} />
              </th>
            ))}
            <th scope="col" className={`${cell} rounded-r-lg text-center font-semibold`}>
              <span className="flex flex-col items-center">
                <LegendDot color={TOTAL_COLOR} label="Total Unit holds" />
                <span className="text-xs font-normal text-gray-500">(All statuses)</span>
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          {SALES_GROUP_ROWS.length === 0 ? (
            <tr>
              <td colSpan={STATUSES.length + 4} className="px-5 py-12 text-center">
                <p className="text-sm font-semibold text-gray-900">No Data</p>
                <p className="text-xs text-gray-600">No holding grid data available</p>
              </td>
            </tr>
          ) : (
            SALES_GROUP_ROWS.map((row) => (
              <tr key={row.salesGroup} className="border-b border-gray-100">
                <td className={`${cell} text-gray-700`}>{row.salesGroup}</td>
                <td className={`${cell} text-gray-700`}>{row.position}</td>
                <td className={`${cell} text-gray-700`}>{row.division}</td>
                {STATUSES.map((s) => (
                  <td key={s.key} className={`${cell} text-center text-gray-700`}>
                    {row.counts[s.key]}
                  </td>
                ))}
                <td className={`${cell} text-center text-gray-700`}>{sumCounts(row.counts)}</td>
              </tr>
            ))
          )}
        </tbody>
        {SALES_GROUP_ROWS.length > 0 && (
          <tfoot>
            <tr className="border-t border-primary-100">
              <td colSpan={3} className={`${cell} font-semibold text-gray-900`}>
                <span className="inline-flex items-center gap-2">
                  Overall Total
                  <InfoTip align="left" text="Combined unit hold totals across all sales groups, including every status." />
                </span>
              </td>
              {overall.map((n, i) => (
                <td key={STATUSES[i].key} className={`${cell} text-center font-semibold text-gray-900`}>
                  {n}
                </td>
              ))}
              <td className={`${cell} text-center font-semibold text-gray-900`}>{overallTotal}</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

// --- Page ----------------------------------------------------------------

export default function Dashboard() {
  return (
    <Layout active="dashboard" breadcrumb={["Dashboard"]}>
      <ProfileNoticeBanner />
      <div className="flex w-full flex-col gap-4 px-4 py-4 sm:gap-5 sm:px-5 sm:py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">Welcome back, {CURRENT_USER.name}</h1>
          <DashboardSwitch current="dashboard" />
        </div>

        {/* Unit Holding Overview */}
        <section className="card flex w-full flex-col gap-5 rounded-lg p-4 sm:rounded-xl sm:p-6">
          <CardHeader title="Unit Holding Overview" subtitle={`Summary for ${PERIOD}`} />

          <div className="flex flex-col gap-4 sm:gap-5 lg:flex-row">
            <div className="flex w-full flex-col gap-4 sm:gap-5 lg:w-[360px]">
              <HoldMetricTile icon={AnimatedBuildingIcon} title="Units currently on Hold" value={HELD_UNITS} note="Total units currently on hold" />
              <HoldMetricTile icon={AnimatedCarIcon} title="Parking Slots currently on Hold" value={HELD_PARKING} note="Total parking slots currently on hold" />
            </div>
            <StatusChart />
          </div>
        </section>

        {/* Unit Hold Summary by Sales Group */}
        <section className="card flex w-full flex-col gap-5 rounded-lg p-4 sm:rounded-xl sm:p-6">
          <CardHeader
            title="Unit Hold Summary by Sales Group"
            subtitle="Number of unit holds by status for each Sales Group."
            info="Shows unit hold counts by status across sales groups, positions, and divisions."
          />
          <SalesGroupTable />
          <p className="flex items-center gap-2 text-sm italic text-primary-600">
            <InfoIcon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
            Total Unit Holds includes all hold statuses.
          </p>
        </section>

        {/* Commission Registry */}
        <section className="card flex w-full flex-col gap-5 rounded-lg p-4 sm:rounded-xl sm:p-6">
          <CardHeader title="COMMISSION REGISTRY" subtitle={`Summary for ${PERIOD}`} />

          <div className="flex flex-col gap-3 sm:gap-5">
            <SectionAccentHeading>Qualified Commission</SectionAccentHeading>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              {QUALIFIED_COMMISSION_METRICS.map((metric) => (
                <div
                  key={metric.label}
                  className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50 p-4 sm:gap-4 sm:rounded-xl sm:p-5"
                >
                  <FeaturedIcon icon={metric.icon} size={36} />
                  <div className="flex flex-col gap-0.5">
                    <p className="text-xs font-medium text-gray-700 sm:text-sm">{metric.label}</p>
                    <p className="text-lg font-bold text-gray-900 sm:text-xl">{metric.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:gap-5">
            <SectionAccentHeading>My Advance Commission</SectionAccentHeading>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              {ADVANCE_COMMISSION_METRICS.map((metric) => (
                <div
                  key={metric.label}
                  className="flex flex-col gap-3 rounded-lg border border-primary-50 px-4 py-3 sm:gap-5 sm:rounded-xl sm:px-5 sm:py-4"
                  style={{ backgroundImage: "linear-gradient(117deg, rgb(255, 255, 255) 1.5%, rgb(240, 245, 255) 98.8%)" }}
                >
                  <div className="flex items-start justify-between gap-2 sm:gap-3">
                    <div className="flex min-w-0 items-start gap-3 sm:gap-6">
                      <FeaturedIcon icon={metric.icon} size={32} />
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <p className="text-2xl font-bold leading-8 tracking-tight text-primary-500 sm:text-[36px] sm:leading-[44px] sm:tracking-[-0.72px]">
                          {metric.value}
                        </p>
                        <p className="line-clamp-2 text-xs font-medium text-gray-700 sm:text-base">{metric.label}</p>
                      </div>
                    </div>
                    <span className={"shrink-0 whitespace-nowrap rounded-full px-2 py-1 text-xs font-medium text-white " + metric.badgeClass}>
                      {metric.badge}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
