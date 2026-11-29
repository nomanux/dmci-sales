import { useSyncExternalStore } from "react";

/**
 * Sample data for the lessee (client) portal until the API is wired in.
 * What the lessee does here (uploads, signing, paying) updates this
 * in-memory store for the session.
 */

export type Track = "rto" | "dmci" | "non-dmci";
export type Account = "developer" | "enrolled";

export const TYPE_LABEL: Record<Track, string> = {
  rto: "RTO",
  dmci: "Leasing: DMCI owned",
  "non-dmci": "Leasing: non-DMCI owned",
};

export const ACCOUNT_LABEL: Record<Account, string> = {
  developer: "Developer account (DMCI owned)",
  enrolled: "Enrolled account (non-DMCI owned)",
};

export const STEPS = [
  { title: "Application submitted", detail: "Tenant Information Sheet received" },
  { title: "Reservation Agreement signed", detail: "RA synced to your account" },
  { title: "Reservation paid", detail: "Payment cleared" },
  { title: "Documents review", detail: "Reviewed by DICD" },
  { title: "Credit review", detail: "Reviewed by Credit and Collection" },
  { title: "Contract and deposits", detail: "Opens after credit approval" },
  { title: "Original copies", detail: "Hand in your original documents" },
  { title: "Turnover date set", detail: "Property care or Leasing sets the date" },
];

export type ReqStatus = "Submitted" | "Sufficient" | "Deficient" | "Not submitted";

export interface Requirement {
  name: string;
  /** Short name for "Upload Valid IDs" style prompts. */
  short: string;
  status: ReqStatus;
  remarks: string;
}

export type ContractStatus = "Draft" | "Released" | "Signed";

export interface Contract {
  contractNo: string;
  unit: string;
  advanceRental: number;
  status: ContractStatus;
}

export type BillStatus = "Upcoming" | "Due" | "Paid";

export interface Bill {
  billNo: string;
  due: string;
  amount: number;
  status: BillStatus;
}

export type OriginalStatus = "Received" | "Not Received" | "Submitted";

export interface Original {
  name: string;
  /** pay: a deposit paid online; file: a document the lessee uploads. */
  kind: "pay" | "file";
  rtoOnly?: boolean;
  status: OriginalStatus;
}

export interface PmoItem {
  code: "PMO" | "PCG" | "LSG";
  title: string;
  team?: string;
  done: boolean;
}

/** Present once the unit is turned over and the lease is active. */
export interface ActiveLease {
  /** ISO dates. */
  start: string;
  turnover: string;
  end: string;
  receiptNo: string;
  receiptStatus: "Provisional" | "Official";
}

export interface PortalApplication {
  tisNo: string;
  track: Track;
  account: Account;
  project: string;
  unit: string;
  /** ISO date. */
  submitted: string;
  /** Stage shown on the applications list. */
  stage: string;
  /** Current progress step, 1-8; 9 means every step is done. */
  step: number;
  requirements: Requirement[];
  contract: Contract | null;
  bills: Bill[];
  originals: Original[];
  pmo: PmoItem[];
  lease?: ActiveLease;
}

/** "Residential Regular Leasing" / "Residential Rent-To-Own". */
export function programLabel(track: Track) {
  return track === "rto" ? "Residential Rent-To-Own" : "Residential Regular Leasing";
}

const DEVELOPER_REQUIREMENTS: Requirement[] = [
  { name: "Reservation fee (proof of payment)", short: "Reservation fee", status: "Submitted", remarks: "" },
  { name: "Reservation Agreement", short: "Reservation Agreement", status: "Sufficient", remarks: "" },
  {
    name: "Valid IDs with 3 specimen signatures",
    short: "Valid IDs",
    status: "Deficient",
    remarks: "DICD: Second id is expired. Please upload a valid one",
  },
  { name: "Tenant Information Sheet", short: "Tenant Information Sheet", status: "Sufficient", remarks: "" },
];

const ORIGINALS: Original[] = [
  { name: "Reservation fee", kind: "file", status: "Received" },
  { name: "2 months security deposit", kind: "pay", status: "Not Received" },
  { name: "Utility bill deposit", kind: "pay", status: "Not Received" },
  { name: "Reservation Agreement", kind: "file", status: "Received" },
  { name: "Valid IDs with 3 specimen signatures", kind: "file", status: "Received" },
  { name: "Tenant Information Sheet", kind: "file", status: "Received" },
  { name: "Proof of income", kind: "file", rtoOnly: true, status: "Not Received" },
  { name: "Proof of billing", kind: "file", rtoOnly: true, status: "Not Received" },
  { name: "NOA", kind: "file", rtoOnly: true, status: "Not Received" },
  { name: "Computation sheet", kind: "file", status: "Not Received" },
  { name: "Signed contract", kind: "file", status: "Not Received" },
  { name: "PDCs / approved ADA", kind: "file", status: "Not Received" },
];

const PMO: PmoItem[] = [
  { code: "PMO", title: "House rules conformed", done: false },
  { code: "PCG", title: "Move-in clearance processing", done: false },
  { code: "LSG", title: "Contract copy", team: "Leasing", done: false },
];

const bills = (amount: number, status: (i: number) => BillStatus): Bill[] =>
  ["2026-11-01", "2026-12-01", "2027-01-01"].map((due, i) => ({
    billNo: `BL-000${i + 1}`,
    due,
    amount,
    status: status(i),
  }));

let applications: PortalApplication[] = [
  {
    tisNo: "TIS-0003",
    track: "rto",
    account: "developer",
    project: "Andea",
    unit: "Unit 0815",
    submitted: "2025-01-05",
    stage: "Documents review",
    step: 5,
    requirements: DEVELOPER_REQUIREMENTS,
    contract: { contractNo: "LC-0001", unit: "Unit 0815", advanceRental: 25000, status: "Draft" },
    bills: bills(25000, () => "Upcoming"),
    originals: ORIGINALS,
    pmo: PMO,
  },
  {
    tisNo: "TIS-0007",
    track: "non-dmci",
    account: "enrolled",
    project: "Almond",
    unit: "Unit 1803",
    submitted: "2025-01-07",
    stage: "Credit review",
    step: 5,
    requirements: [
      { name: "Reservation fee", short: "Reservation fee", status: "Submitted", remarks: "" },
      { name: "Reservation Agreement", short: "Reservation Agreement", status: "Sufficient", remarks: "" },
      { name: "Valid IDs", short: "Valid IDs", status: "Sufficient", remarks: "" },
      { name: "Tenant Information Sheet", short: "Tenant Information Sheet", status: "Sufficient", remarks: "" },
    ],
    contract: null,
    bills: [],
    originals: [],
    pmo: [],
  },
  {
    tisNo: "TIS-0001",
    track: "dmci",
    account: "developer",
    project: "Almond",
    unit: "Unit 1204",
    submitted: "2025-01-03",
    stage: "Moved in",
    step: 9,
    requirements: DEVELOPER_REQUIREMENTS.map((r) => ({ ...r, status: "Sufficient", remarks: "" })),
    contract: { contractNo: "LC-0098", unit: "Unit 1204", advanceRental: 25000, status: "Signed" },
    bills: bills(25000, (i) => (i === 0 ? "Paid" : "Upcoming")),
    originals: ORIGINALS.filter((o) => !o.rtoOnly).map((o) => ({ ...o, status: "Received" })),
    pmo: PMO.map((p) => ({ ...p, done: true })),
    lease: { start: "2026-11-01", turnover: "2026-11-15", end: "2027-10-31", receiptNo: "PR-0001", receiptStatus: "Provisional" },
  },
];

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function update(tisNo: string, change: (app: PortalApplication) => PortalApplication) {
  applications = applications.map((a) => (a.tisNo === tisNo ? change(a) : a));
  listeners.forEach((l) => l());
}

export function usePortalApplications() {
  return useSyncExternalStore(subscribe, () => applications);
}

/** The first thing the lessee has to do, or null when nothing is waiting on them. */
export function nextAction(app: PortalApplication): string | null {
  const deficient = app.requirements.find((r) => r.status === "Deficient");
  if (deficient) return `Upload ${deficient.short}`;
  if (app.contract?.status === "Released") return "Sign your lease contract";
  return null;
}

export function submitRequirement(tisNo: string, name: string) {
  update(tisNo, (a) => ({
    ...a,
    requirements: a.requirements.map((r) => (r.name === name ? { ...r, status: "Submitted", remarks: "" } : r)),
  }));
}

export function signContract(tisNo: string) {
  update(tisNo, (a) => (a.contract ? { ...a, contract: { ...a.contract, status: "Signed" } } : a));
}

export function submitOriginal(tisNo: string, name: string, status: OriginalStatus) {
  update(tisNo, (a) => ({
    ...a,
    originals: a.originals.map((o) => (o.name === name ? { ...o, status } : o)),
  }));
}

export function formatPhp(amount: number) {
  return `PHP ${amount.toLocaleString("en-US")}`;
}

/** "Jan 5, 2025", as in the portal designs. */
export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
