/**
 * The application link "sent" to a client. Create Link saves the latest one
 * here so the mail preview (/mydmci/mail) and the apply link
 * (/mydmci/apply/:code) show what was generated. It is kept in this
 * browser's localStorage, so the mail can be opened in another tab; when
 * nothing has been generated yet, the Figma sample invite is used.
 */

import { LINK_EXPIRY_DAYS } from "@/linkExpiry";

export type InviteType = "rto" | "lease-dmci" | "lease-non-dmci";

export interface Invite {
  code: string;
  type: InviteType;
  seller: string;
  email: string;
  project: string;
  /** Building code within the project, e.g. "AGP-00A". Older saved invites may lack it. */
  building?: string;
  floor: string;
  unit: string;
  /** Type of unit (Studio, 1 Bedroom ...), from the unit. Older saved invites may lack it. */
  unitType?: string;
  /** "Monthly" (the only option in the MVP). Older saved invites may lack it. */
  paymentTerms?: string;
  parking: string;
  dressUp: string;
  leaseTerm: string;
  /** Monthly rate in PHP. */
  leaseRate: number;
  /** ISO date the link was sent. */
  sentOn: string;
  /** ISO date the link stops working. */
  expires: string;
}

export const INVITE_TYPE_LABEL: Record<InviteType, string> = {
  rto: "Rent-To-Own – DMCI owned",
  "lease-dmci": "Regular Leasing – DMCI owned",
  "lease-non-dmci": "Regular Leasing – non-DMCI owned",
};

/** "Regular Leasing" / "Rent-To-Own", as used in the email copy. */
export function programName(type: InviteType) {
  return type === "rto" ? "Rent-To-Own" : "Regular Leasing";
}

export function inviteUrl(code: string) {
  return `mydmcihomes.com/apply/${code}`;
}

function isoInDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Sample from Figma "QR/Link Email Template - Residential Regular Leasing -
 * Active". Dated from today (sent today, 30 days to expire, like a newly
 * generated link) so the sample link is always active.
 */
export const SAMPLE_INVITE: Invite = {
  code: "AB12",
  type: "lease-dmci",
  seller: "Olivia Rhye",
  email: "john@example.com",
  project: "Tower A",
  floor: "12th Floor",
  unit: "Unit 1204",
  unitType: "1 Bedroom",
  parking: "P-105",
  dressUp: "Standard",
  leaseTerm: "12 months",
  leaseRate: 25000,
  sentOn: isoInDays(0),
  expires: isoInDays(LINK_EXPIRY_DAYS),
};

const KEY = "mydmci.latestInvite";

export function saveInvite(invite: Invite) {
  try {
    localStorage.setItem(KEY, JSON.stringify(invite));
  } catch {
    // Storage blocked (private window etc.): the mail falls back to the sample.
  }
}

export function loadInvite(code?: string): Invite {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Invite | null;
    if (saved && (!code || saved.code === code)) return saved;
  } catch {
    // Ignore unreadable storage.
  }
  return code && code !== SAMPLE_INVITE.code ? { ...SAMPLE_INVITE, code } : SAMPLE_INVITE;
}

export function isExpired(invite: Invite, today = new Date()) {
  return new Date(`${invite.expires}T23:59:59`) < today;
}

/** "November 4, 2026". */
export function longDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}
