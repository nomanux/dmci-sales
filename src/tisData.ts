/**
 * Sample Tenant Information Sheets for the seller portal's RTO & Leasing › TIS
 * list and TIS details. Figma: DMCI-SID-Portal 163916:81465 (list) and
 * 164049:136516 (details).
 */

export type TisType = "RTO" | "Leasing: DMCI owned" | "Leasing: non-DMCI owned";
export type UnitStatus = "Hold for Lease" | "For Lease" | "Leased" | "Maintenance";
/** One stage of the lease: done, in progress, not started yet, or stopped (deactivated). */
export type StageState = "done" | "current" | "todo" | "stopped";

/** The seven stages, in order, as named on the details page. */
export const STAGES = [
  "TIS Submitted",
  "Reservation Agreement Signed",
  "Reservation Fee Paid",
  "Documents",
  "Credit Review",
  "Deposit and Lease Contract",
  "Move-in",
] as const;

export interface Tis {
  tisNo: string;
  client: string;
  email: string;
  mobile: string;
  type: TisType;
  unit: string;
  unitStatus: UnitStatus;
  /** One state per entry in STAGES. */
  progress: StageState[];
  currentStage: string;
  updated: string;
  lease: { parking: string; dressUp: string; term: string; start: string; rate: string };
}

const P = (s: string): StageState[] =>
  s.split("").map((c) => (c === "d" ? "done" : c === "c" ? "current" : c === "x" ? "stopped" : "todo"));

const LEASE = { parking: "None", dressUp: "Bare", term: "12 months · Monthly", start: "Jan 01, 2027" };

export const TIS_LIST: Tis[] = [
  { tisNo: "TIS-0001", client: "John Doe", email: "john.doe@example.com", mobile: "0917 000 0001", type: "RTO", unit: "Tower A · Unit", unitStatus: "Hold for Lease", progress: P("dc....."), currentStage: "Reservation Agreement", updated: "Jan 3, 2025 11:00 AM", lease: { ...LEASE, rate: "PHP 25,000 / mo" } },
  { tisNo: "TIS-0002", client: "Mary Reyes", email: "mary.reyes@example.com", mobile: "0917 000 0000", type: "Leasing: DMCI owned", unit: "Tower A · Unit 2", unitStatus: "For Lease", progress: P("dddcc.."), currentStage: "Documents Credit", updated: "Jan 11, 2025 11:00 AM", lease: { ...LEASE, rate: "PHP 30,000 / mo" } },
  { tisNo: "TIS-0003", client: "Sarah Wilson", email: "sarah.wilson@example.com", mobile: "0917 000 0003", type: "Leasing: non-DMCI owned", unit: "Tower A · Unit 4", unitStatus: "Leased", progress: P("ddddddc"), currentStage: "Move-in", updated: "Jan 9, 2025 11:00 AM", lease: { ...LEASE, rate: "PHP 55,000 / mo" } },
  { tisNo: "TIS-0004", client: "Chris Brown", email: "chris.brown@example.com", mobile: "0917 000 0004", type: "RTO", unit: "Tower B · Unit 1", unitStatus: "Maintenance", progress: P("ddddx.."), currentStage: "Deactivated", updated: "Jan 12, 2025 11:00 AM", lease: { ...LEASE, rate: "PHP 70,000 / mo" } },
  { tisNo: "TIS-0005", client: "Michael Smith", email: "michael.smith@example.com", mobile: "0917 000 0005", type: "Leasing: DMCI owned", unit: "Tower A · Unit 1", unitStatus: "Leased", progress: P("ddddddd"), currentStage: "Moved-in", updated: "Jan 8, 2025 11:00 AM", lease: { ...LEASE, rate: "PHP 30,000 / mo" } },
  { tisNo: "TIS-0006", client: "Alice Johnson", email: "alice.johnson@example.com", mobile: "0917 000 0006", type: "Leasing: non-DMCI owned", unit: "Tower C · Unit 1", unitStatus: "Hold for Lease", progress: P("dc....."), currentStage: "Reservation Agreement", updated: "Jan 10, 2025 11:00 AM", lease: { ...LEASE, rate: "PHP 35,000 / mo" } },
  { tisNo: "TIS-0007", client: "Linda Taylor", email: "linda.taylor@example.com", mobile: "0917 000 0007", type: "RTO", unit: "Tower B · Unit 2", unitStatus: "For Lease", progress: P("dddcc.."), currentStage: "Documents Credit", updated: "Jan 6, 2025 11:00 AM", lease: { ...LEASE, rate: "PHP 45,000 / mo" } },
  { tisNo: "TIS-0008", client: "Emily Davis", email: "emily.davis@example.com", mobile: "0917 000 0008", type: "Leasing: DMCI owned", unit: "Tower A · Unit 3", unitStatus: "Leased", progress: P("ddddddc"), currentStage: "Move-in", updated: "Jan 7, 2025 11:00 AM", lease: { ...LEASE, rate: "PHP 50,000 / mo" } },
  { tisNo: "TIS-0009", client: "John Doe", email: "john.doe2@example.com", mobile: "0917 000 0009", type: "RTO", unit: "Tower B · Unit 3", unitStatus: "Maintenance", progress: P("ddddx.."), currentStage: "Deactivated", updated: "Jan 4, 2025 11:00 AM", lease: { ...LEASE, rate: "PHP 60,000 / mo" } },
  { tisNo: "TIS-0010", client: "David Martinez", email: "david.martinez@example.com", mobile: "0917 000 0010", type: "Leasing: non-DMCI owned", unit: "Tower C · Unit 2", unitStatus: "Hold for Lease", progress: P("dc....."), currentStage: "Reservation Agreement", updated: "Jan 5, 2025 11:00 AM", lease: { ...LEASE, rate: "PHP 80,000 / mo" } },
];

/** The line under each stage on the details page. */
export function stageNote(stage: number, state: StageState, tis: Tis): string {
  if (state === "stopped") return "Deactivated";
  if (state === "todo") return stage === STAGES.length - 1 ? "Date not set" : "Not started";
  if (state === "current") {
    if (stage === 3) return "In review · 3 of 5 received";
    return "In progress";
  }
  const notes = [
    "Nov 05, 2026 · 3:52 PM · Unit held · Synced to D365",
    "Nov 05, 2026 · 4:10 PM",
    `Nov 05, 2026 · Online · PR-${tis.tisNo.slice(4)} · Hold no longer expires`,
    "Complete · 5 of 5 received",
    "Approved · Nov 12, 2026",
    "Deposit paid · Contract signed Nov 20, 2026",
    "Moved in · Jan 01, 2027",
  ];
  return notes[stage];
}

export const UNIT_STATUS_STYLES: Record<UnitStatus, string> = {
  "Hold for Lease": "border-warning-200 bg-warning-50 text-warning-700",
  "For Lease": "border-[#98b9ff] bg-[#f0f5ff] text-primary-500",
  Leased: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Maintenance: "border-gray-200 bg-gray-50 text-gray-700",
};

export const PROGRESS_COLORS: Record<StageState, string> = {
  done: "bg-[#06318a]",
  current: "bg-[#8cadf2]",
  todo: "bg-[#e9eaeb]",
  stopped: "bg-[#d92d20]",
};
