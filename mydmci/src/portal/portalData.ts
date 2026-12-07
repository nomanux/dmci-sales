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

/** The signed-in lessee. Comes from the account once the API is wired in. */
export const LESSEE = { name: "John Doe", email: "john@example.com", mobile: "0917 000 0000" };

/** Who signed the contract and when, kept as the audit record. */
export interface ContractSignature {
  /** Full name as typed by the lessee. */
  name: string;
  /** ISO date and time. */
  signedAt: string;
  /** Where the one-time code went. */
  otpSentTo: string;
}

export interface Contract {
  contractNo: string;
  unit: string;
  advanceRental: number;
  status: ContractStatus;
  monthlyRent: number;
  termMonths: number;
  securityDeposit: number;
  /** ISO date. */
  leaseStart: string;
  signature?: ContractSignature;
}

export type BillStatus = "Upcoming" | "Due" | "Paid";

export interface Bill {
  billNo: string;
  due: string;
  amount: number;
  status: BillStatus;
}

export type OriginalStatus = "Received" | "Not Received" | "Submitted";

/**
 * Docs-in original copies.
 * file: the lessee uploads a photo or scan (soft copy) in the portal, then
 *   hands in the paper original (hard copy) at the office. Status:
 *   Not Received = nothing yet, Submitted = soft copy uploaded,
 *   Received = staff ticked that the hard copy arrived and matches. Only
 *   Received counts as verified.
 * pay: a deposit paid online. Not Received = not paid, Submitted = payment
 *   waiting for Treasury, Received = paid.
 */
export interface Original {
  name: string;
  kind: "pay" | "file";
  rtoOnly?: boolean;
  status: OriginalStatus;
  /** ISO date and time the soft copy was uploaded. */
  copyUploadedAt?: string;
  /** Set by staff in the admin portal once the paper original is in hand. */
  hardCopy?: { receivedAt: string; receivedBy: string };
}

/** What the status means for this row, in words for the lessee and staff. */
export function originalLabel(o: Original): string {
  if (o.kind === "pay") return o.status === "Received" ? "Paid" : o.status === "Submitted" ? "Payment pending" : "Not paid";
  return o.status === "Received" ? "Verified" : o.status === "Submitted" ? "Copy uploaded" : "Not submitted";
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
  /**
   * Another client's application, kept here only so the admin (Docs-in
   * original copies, Lease Contracts) has more samples. The lessee portal
   * never lists it.
   */
  staffSample?: boolean;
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

const RECEIVED = {
  status: "Received" as const,
  copyUploadedAt: "2026-10-28T09:30:00",
  hardCopy: { receivedAt: "2026-11-03T14:10:00", receivedBy: "Olivia Rhye" },
};

const ORIGINALS: Original[] = [
  { name: "Reservation fee", kind: "file", ...RECEIVED },
  { name: "2 months security deposit", kind: "pay", status: "Not Received" },
  { name: "Utility bill deposit", kind: "pay", status: "Not Received" },
  { name: "Reservation Agreement", kind: "file", ...RECEIVED },
  { name: "Valid IDs with 3 specimen signatures", kind: "file", ...RECEIVED },
  { name: "Tenant Information Sheet", kind: "file", ...RECEIVED },
  { name: "Proof of income", kind: "file", rtoOnly: true, status: "Not Received" },
  { name: "Proof of billing", kind: "file", rtoOnly: true, status: "Not Received" },
  { name: "NOA", kind: "file", rtoOnly: true, status: "Not Received" },
  { name: "Computation sheet", kind: "file", status: "Not Received" },
  { name: "Signed contract", kind: "file", status: "Not Received" },
  // Soft copy uploaded; staff still need the paper checks.
  { name: "PDCs / approved ADA", kind: "file", status: "Submitted", copyUploadedAt: "2026-12-05T16:20:00" },
];

/**
 * Original copies part way through: the first `verified` documents checked
 * against the paper original, the next `waiting` uploaded and waiting for
 * staff, the rest not uploaded yet. Leasing accounts skip the RTO-only rows.
 */
function originalsInProgress(track: Track, verified: number, waiting: number, depositsPaid: boolean): Original[] {
  let file = 0;
  return ORIGINALS.filter((o) => track === "rto" || !o.rtoOnly).map((o) => {
    if (o.kind === "pay") return { ...o, status: depositsPaid ? "Received" : "Not Received", copyUploadedAt: undefined };
    file += 1;
    if (file <= verified) return { ...o, ...RECEIVED };
    if (file <= verified + waiting) return { ...o, status: "Submitted", copyUploadedAt: "2026-12-04T11:05:00", hardCopy: undefined };
    return { ...o, status: "Not Received", copyUploadedAt: undefined, hardCopy: undefined };
  });
}

/** A contract for the staff-only samples; the number and status match Lease Contracts. */
function sampleContract(contractNo: string, unit: string, rent: number, status: ContractStatus): Contract {
  return { contractNo, unit, advanceRental: rent, status, monthlyRent: rent, termMonths: 12, securityDeposit: rent * 2, leaseStart: "2026-12-01" };
}

/** Staff-only samples (other clients) at the contract stage, for the admin lists. */
function staffSample(
  tisNo: string,
  track: Track,
  project: string,
  unit: string,
  contract: Contract,
  originals: Original[],
): PortalApplication {
  return {
    tisNo,
    track,
    account: "developer",
    project,
    unit,
    submitted: "2026-09-20",
    stage: "Contract and deposits",
    step: contract.status === "Signed" ? 7 : 6,
    requirements: DEVELOPER_REQUIREMENTS.map((r) => ({ ...r, status: "Sufficient", remarks: "" })),
    contract,
    bills: [],
    originals,
    pmo: PMO,
    staffSample: true,
  };
}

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
    // Valid IDs is Deficient, so the documents review is still open.
    step: 4,
    requirements: DEVELOPER_REQUIREMENTS,
    // The contract appears after credit approval.
    contract: null,
    bills: [],
    originals: ORIGINALS,
    pmo: PMO,
  },
  {
    tisNo: "TIS-0005",
    track: "rto",
    account: "developer",
    project: "Allegra Garden Place",
    unit: "Unit 1507",
    submitted: "2025-01-04",
    stage: "Contract and deposits",
    step: 6,
    requirements: DEVELOPER_REQUIREMENTS.map((r) => ({ ...r, status: "Sufficient", remarks: "" })),
    // Released by DICD, so the lessee can sign it now.
    contract: {
      contractNo: "LC-0001",
      unit: "Unit 1507",
      advanceRental: 25000,
      status: "Released",
      monthlyRent: 25000,
      termMonths: 12,
      securityDeposit: 50000,
      leaseStart: "2026-11-01",
    },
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
    contract: {
      contractNo: "LC-0098",
      unit: "Unit 1204",
      advanceRental: 25000,
      status: "Signed",
      monthlyRent: 25000,
      termMonths: 12,
      securityDeposit: 50000,
      leaseStart: "2026-11-01",
      signature: { name: "John Doe", signedAt: "2026-10-20T10:15:00", otpSentTo: "0917 *** 0000" },
    },
    bills: bills(25000, (i) => (i === 0 ? "Paid" : "Upcoming")),
    originals: ORIGINALS.filter((o) => !o.rtoOnly).map((o) => ({ ...o, ...(o.kind === "file" ? RECEIVED : { status: "Received" as const }) })),
    pmo: PMO.map((p) => ({ ...p, done: true })),
    lease: { start: "2026-11-01", turnover: "2026-11-15", end: "2027-10-31", receiptNo: "PR-0001", receiptStatus: "Provisional" },
  },
];

applications = [
  ...applications,
  // Released, not signed yet: only the first documents are in.
  staffSample("TIS-0008", "rto", "Alder Residences", "Unit 0901", sampleContract("LC-0002", "Unit 0901", 28000, "Released"), originalsInProgress("rto", 2, 1, false)),
  // Signed; originals still coming in, so the Docs-in clearance is open.
  staffSample("TIS-0012", "dmci", "Kai Garden Residences", "Unit 1408", sampleContract("LC-0004", "Unit 1408", 30000, "Signed"), originalsInProgress("dmci", 5, 1, true)),
  staffSample("TIS-0020", "rto", "Allegra Garden Place", "Unit 0720", sampleContract("LC-0008", "Unit 0720", 26000, "Signed"), originalsInProgress("rto", 8, 2, true)),
  // Every original verified: cleared for turnover.
  staffSample("TIS-0022", "rto", "Andea", "Unit 0508", sampleContract("LC-0010", "Unit 0508", 24000, "Signed"), originalsInProgress("rto", 10, 0, true)),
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

/** Every application in the store, staff samples included (admin pages). */
export function usePortalApplications() {
  return useSyncExternalStore(subscribe, () => applications);
}

const lesseeOnly = (list: PortalApplication[]) => list.filter((a) => !a.staffSample);
let lesseeCache: { from: PortalApplication[]; list: PortalApplication[] } | null = null;

/** The signed-in lessee's own applications (portal pages). */
export function useLesseeApplications() {
  const all = usePortalApplications();
  if (lesseeCache?.from !== all) lesseeCache = { from: all, list: lesseeOnly(all) };
  return lesseeCache.list;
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

/** Only a Released contract can be signed. Call after the OTP is verified. */
export function signContract(tisNo: string, signature: ContractSignature) {
  update(tisNo, (a) =>
    a.contract?.status === "Released" ? { ...a, contract: { ...a.contract, status: "Signed", signature } } : a,
  );
}

/** Admin released the contract (Lease Contracts): the lessee can now sign it. */
export function releasePortalContract(tisNo: string, contractNo: string) {
  update(tisNo, (a) =>
    a.contract?.contractNo === contractNo && a.contract.status === "Draft" ? { ...a, contract: { ...a.contract, status: "Released" } } : a,
  );
}

/**
 * Treasury confirms (or rejects) a deposit the lessee paid online. Only a
 * payment the lessee started (Payment pending) can be confirmed; rejecting it
 * sends the row back to Not paid so the lessee can pay again.
 */
export function confirmDeposit(tisNo: string, name: string, confirmed: boolean) {
  update(tisNo, (a) => ({
    ...a,
    originals: a.originals.map((o) =>
      o.name === name && o.kind === "pay" && o.status === "Submitted" ? { ...o, status: confirmed ? "Received" : "Not Received" } : o,
    ),
  }));
}

/** Names match when they differ only in case or spacing. */
export function sameName(a: string, b: string) {
  const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
  return norm(a) !== "" && norm(a) === norm(b);
}

/** "0917 000 0000" -> "0917 *** 0000". */
export function maskMobile(mobile: string) {
  const parts = mobile.split(" ");
  return parts.length === 3 ? `${parts[0]} *** ${parts[2]}` : mobile;
}

/** "john@example.com" -> "j***@example.com". */
export function maskEmail(email: string) {
  const [user, domain] = email.split("@");
  return domain ? `${user[0]}***@${domain}` : email;
}

/** "Oct 20, 2026, 10:15 AM". */
export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Lessee uploads a soft copy, or starts a deposit payment. */
export function submitOriginal(tisNo: string, name: string, status: OriginalStatus) {
  update(tisNo, (a) => ({
    ...a,
    originals: a.originals.map((o) =>
      o.name !== name
        ? o
        : { ...o, status, ...(o.kind === "file" && status === "Submitted" ? { copyUploadedAt: new Date().toISOString() } : {}) },
    ),
  }));
}

/**
 * Staff tick (or untick) that the paper original arrived and matches the
 * soft copy. Needs a soft copy first; only then is the document verified.
 */
export function setHardCopyReceived(tisNo: string, name: string, receivedBy: string | null) {
  update(tisNo, (a) => ({
    ...a,
    originals: a.originals.map((o) => {
      if (o.name !== name || o.kind !== "file" || !o.copyUploadedAt) return o;
      return receivedBy
        ? { ...o, status: "Received", hardCopy: { receivedAt: new Date().toISOString(), receivedBy } }
        : { ...o, status: "Submitted", hardCopy: undefined };
    }),
  }));
}

export function formatPhp(amount: number) {
  return `PHP ${amount.toLocaleString("en-US")}`;
}

/** "Jan 5, 2025", as in the portal designs. */
export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
