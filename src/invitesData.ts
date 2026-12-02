/**
 * Sample client invites for RTO & Leasing › Client Invites and Invite Details.
 * Figma: DMCI-SID-Portal 163723:75644 (list), 163761:122405 (details, awaiting
 * TIS), 163789:118287 (details, TIS submitted).
 */

export type InviteType = "RTO" | "Leasing: DMCI owned" | "Leasing: non-DMCI owned";
export type InviteStatus = "Active" | "TIS Submitted" | "Expired" | "Unit Taken" | "Cancelled";

export interface Invite {
  id: string;
  email: string;
  type: InviteType;
  unit: string;
  leaseRate: string;
  sent: string;
  expires: string;
  status: InviteStatus;
  /** The TIS this invite produced, once the client submitted it. */
  tisNo?: string;
  project: string;
  /** Building code within the project, e.g. "AGP-00A". */
  building?: string;
  floor: string;
  parking: string;
  dressUp: string;
  leaseTerm: string;
  paymentTerms: string;
  startDate: string;
  /** Expired invites: the seller saved new details, so Regenerate and Resend is allowed. */
  edited?: boolean;
}

const DETAILS = {
  project: "Flair Towers",
  building: "AGP-00A",
  floor: "12F",
  parking: "P2-045 · Basement 2",
  dressUp: "Standard",
  leaseTerm: "12 months",
  paymentTerms: "Monthly",
  startDate: "10/12/2025",
};

const row = (n: number, email: string, type: InviteType, unit: string, leaseRate: string, day: number, status: InviteStatus, tisNo?: string): Invite => ({
  id: `INV-2026-${String(410 + n).padStart(5, "0")}`,
  email,
  type,
  unit,
  leaseRate,
  sent: `Jan ${day}, 2025 11:00 AM`,
  expires: `Jan ${day}, 2025 11:00 AM`,
  status,
  tisNo,
  ...DETAILS,
});

export const INVITES: Invite[] = [
  row(8, "olivia@bjitgroup.com", "RTO", "Tower A · Unit", "PHP 25,000", 3, "Active"),
  row(9, "emily@bjitgroup.com", "Leasing: DMCI owned", "Tower A · Unit 2", "PHP 40,000", 11, "TIS Submitted", "TIS-0002"),
  row(10, "jacob@bjitgroup.com", "Leasing: non-DMCI owned", "Tower A · Unit 4", "PHP 55,000", 9, "Expired"),
  row(11, "noah@bjitgroup.com", "RTO", "Tower B · Unit 1", "PHP 70,000", 12, "Unit Taken"),
  row(12, "ethan@bjitgroup.com", "Leasing: DMCI owned", "Tower A · Unit 1", "PHP 30,000", 8, "Cancelled"),
  row(13, "ava@bjitgroup.com", "Leasing: non-DMCI owned", "Tower C · Unit 1", "PHP 35,000", 10, "Active"),
  row(14, "isabella@bjitgroup.com", "RTO", "Tower B · Unit 2", "PHP 45,000", 6, "TIS Submitted", "TIS-0007"),
  row(15, "liam@bjitgroup.com", "Leasing: DMCI owned", "Tower A · Unit 3", "PHP 50,000", 7, "Expired"),
  row(16, "sophia@bjitgroup.com", "RTO", "Tower B · Unit 3", "PHP 60,000", 4, "Unit Taken"),
  row(17, "liam@techinnovate.com", "Leasing: non-DMCI owned", "Tower C · Unit 2", "PHP 80,000", 5, "TIS Submitted", "TIS-0010"),
  row(18, "emma@designhub.com", "Leasing: non-DMCI owned", "Tower D · Unit 1", "PHP 90,000", 13, "Expired"),
  row(19, "mason@bjitgroup.com", "Leasing: DMCI owned", "Tower D · Unit 2", "PHP 42,000", 14, "Active"),
];

// Same pill shape as StatusPill, with the invite statuses' own colors from the design.
export const INVITE_STATUS_STYLES: Record<InviteStatus, string> = {
  Active: "border-[#98b9ff] bg-[#f0f5ff] text-primary-500",
  "TIS Submitted": "border-emerald-200 bg-emerald-50 text-emerald-700",
  Expired: "border-gray-200 bg-gray-50 text-gray-700",
  "Unit Taken": "border-warning-200 bg-warning-50 text-warning-700",
  Cancelled: "border-error-200 bg-error-50 text-error-700",
};

/** The Rent-To-Own / Regular Leasing name and its ownership line, as on the type cards. */
export const TYPE_PARTS: Record<InviteType, [string, string]> = {
  RTO: ["Rent-To-Own", "DMCI owned"],
  "Leasing: DMCI owned": ["Regular Leasing", "DMCI owned"],
  "Leasing: non-DMCI owned": ["Regular Leasing", "non-DMCI owned"],
};

/** The application link the client opens (and the QR code encodes). */
export const inviteLink = (invite: Invite) => `mydmcihomes.com/apply/${invite.id}`;

/** "Nov 29, 2026 · 3:12 PM" for a date. */
export function formatStamp(date: Date): string {
  const day = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${day} · ${time}`;
}

/** Links expire this long after sending. */
const LINK_MS = 24 * 60 * 60 * 1000;

/** The ID the next new invite gets, so the review popup can show its link before sending. */
export const nextInviteId = () => `INV-2026-${String(420 + INVITES.length).padStart(5, "0")}`;

/** When a link sent now would expire. */
export const expiryFromNow = () => new Date(Date.now() + LINK_MS);

/**
 * Generate and Send / Edit Invite / Regenerate: invites made in this session
 * are kept in INVITES (until the page reloads), so the list and Invite Details
 * show them with their QR code.
 */
export function saveInvite(invite: Omit<Invite, "id" | "sent" | "expires" | "status"> & { id?: string }): Invite {
  const now = new Date();
  const expires = new Date(now.getTime() + LINK_MS);
  const existing = invite.id ? INVITES.find((i) => i.id === invite.id) : undefined;
  if (existing) {
    Object.assign(existing, invite, { sent: formatStamp(now), expires: formatStamp(expires), status: "Active" as const, edited: false });
    return existing;
  }
  const next: Invite = {
    ...invite,
    id: nextInviteId(),
    sent: formatStamp(now),
    expires: formatStamp(expires),
    status: "Active",
  };
  INVITES.unshift(next);
  return next;
}

/**
 * Edit Invite on an expired invite: save the new details without sending.
 * The link stays expired; Invite Details then allows Regenerate and Resend.
 */
export function updateInviteDetails(id: string, details: Omit<Invite, "id" | "sent" | "expires" | "status">): void {
  const existing = INVITES.find((i) => i.id === id);
  if (existing) Object.assign(existing, details, { edited: true });
}
