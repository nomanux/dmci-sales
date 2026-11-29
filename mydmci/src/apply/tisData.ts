/**
 * The client's Tenant Information Sheet (TIS) application for one invite
 * link, kept in this browser's localStorage under the link code so
 * "Save as draft", reloads and the Review step all see the same answers.
 *
 * The long personal-information step reuses the sales app's
 * RepresentativeDetailsStepV4, which keeps its own state, so Review shows
 * sample personal data for those sections (see ReviewStep).
 */

export interface Occupant {
  name: string;
  relationship: string;
  age: string;
}

export interface Helper {
  position: string;
  staysIn: boolean;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface TisDraft {
  agreedPrivacy: boolean;
  idFileName: string | null;
  /** Data URL of the uploaded ID image, for the review thumbnail. */
  idPreview: string | null;
  occupants: Occupant[];
  hasPets: boolean;
  breed: string;
  petCount: string;
  helpers: Helper[];
  vehicleCount: string;
  plates: string;
  contacts: EmergencyContact[];
  confirmed: boolean;
  /** Last step the client reached, 1-5. */
  step: number;
  savedAt: string | null;
  submittedOn: string | null;
  registrationNo: string | null;
}

export const EMPTY_DRAFT: TisDraft = {
  agreedPrivacy: false,
  idFileName: null,
  idPreview: null,
  occupants: [{ name: "", relationship: "", age: "" }],
  hasPets: false,
  breed: "",
  petCount: "",
  helpers: [{ position: "", staysIn: true }],
  vehicleCount: "",
  plates: "",
  contacts: [{ name: "", relationship: "", phone: "" }],
  confirmed: false,
  step: 1,
  savedAt: null,
  submittedOn: null,
  registrationNo: null,
};

const key = (code: string) => `mydmci.tis.${code}`;

export function loadDraft(code: string): TisDraft {
  try {
    const saved = JSON.parse(localStorage.getItem(key(code)) ?? "null") as Partial<TisDraft> | null;
    if (saved) return { ...EMPTY_DRAFT, ...saved };
  } catch {
    // Unreadable storage: start fresh.
  }
  return EMPTY_DRAFT;
}

export function saveDraft(code: string, draft: TisDraft) {
  try {
    localStorage.setItem(key(code), JSON.stringify(draft));
    return true;
  } catch {
    // Storage full or blocked (a large ID photo can exceed the quota): retry without the preview.
    try {
      localStorage.setItem(key(code), JSON.stringify({ ...draft, idPreview: null }));
      return true;
    } catch {
      return false;
    }
  }
}

/* ------------------------------------------------------------------ Mailbox */

/** Emails "sent" to the client during the flow, newest last. */
export interface MailMessage {
  id: string;
  kind: "invite" | "tis-submitted" | "account-setup" | "account-created";
  code: string;
  /** ISO date. */
  sentOn: string;
}

const MAIL_KEY = "mydmci.mailbox";

export function loadMailbox(): MailMessage[] {
  try {
    return (JSON.parse(localStorage.getItem(MAIL_KEY) ?? "[]") as MailMessage[]) ?? [];
  } catch {
    return [];
  }
}

export function sendMail(message: Omit<MailMessage, "id">) {
  const all = loadMailbox().filter((m) => !(m.kind === message.kind && m.code === message.code));
  all.push({ ...message, id: `${message.kind}-${message.code}` });
  try {
    localStorage.setItem(MAIL_KEY, JSON.stringify(all));
  } catch {
    // Storage blocked: the mail page still shows the invite.
  }
}

export function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
