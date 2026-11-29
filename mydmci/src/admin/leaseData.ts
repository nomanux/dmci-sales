import { useSyncExternalStore } from "react";
import type { BadgeTone } from "./Badge";
import type { DocsTrack } from "./docsInData";
import { toIsoDate } from "./dates";

/**
 * Sample lease contracts and turnover schedule until the API is wired in.
 * Changes made in the drawers update these in-memory stores for the session.
 */

/** Type badges as drawn on Lease Contracts and Turnover Schedule. */
export const LEASE_TRACK_LABEL: Record<DocsTrack, string> = {
  rto: "RTO",
  dmci: "DMCI owned",
  "non-dmci": "non-DMCI",
};

export const LEASE_TRACK_TONE: Record<DocsTrack, BadgeTone> = {
  rto: "brand",
  dmci: "indigo",
  "non-dmci": "blue",
};

function createStore<T>(initial: T[]) {
  let items = initial;
  const listeners = new Set<() => void>();
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  };
  return {
    use: () => useSyncExternalStore(subscribe, () => items),
    update: (match: (item: T) => boolean, patch: Partial<T>) => {
      items = items.map((item) => (match(item) ? { ...item, ...patch } : item));
      listeners.forEach((l) => l());
    },
  };
}

/* ---------------------------------------------------------------- Lease contracts */

export type ContractStatus = "Draft" | "Released" | "Signed";

export const CONTRACT_STATUS_TONE: Record<ContractStatus, BadgeTone> = {
  Draft: "gray",
  Released: "info",
  Signed: "success",
};

export interface LeaseContract {
  contractNo: string;
  tisNo: string;
  client: string;
  track: DocsTrack;
  unit: string;
  advanceRental: number;
  status: ContractStatus;
  /** ISO date the draft came from D365. */
  draftedOn: string;
  releasedOn: string | null;
  signedOn: string | null;
  reminded: boolean;
}

const CONTRACT_ROWS: [string, string, DocsTrack, string, number, ContractStatus, string][] = [
  ["TIS-0007", "Eva Lim", "rto", "0612", 25000, "Draft", "2026-11-01"],
  ["TIS-0008", "Gil Yap", "dmci", "0901", 28000, "Released", "2026-10-28"],
  ["TIS-0005", "Ben Tan", "non-dmci", "1101", 26000, "Signed", "2026-10-20"],
  ["TIS-0011", "Olivia Chen", "rto", "0305", 24000, "Draft", "2026-11-03"],
  ["TIS-0012", "Raj Patel", "dmci", "1408", 30000, "Released", "2026-10-30"],
  ["TIS-0015", "Sophie Zhang", "non-dmci", "0717", 22000, "Signed", "2026-10-15"],
  ["TIS-0016", "Mohammed Khan", "non-dmci", "1922", 27000, "Signed", "2026-10-12"],
  ["TIS-0019", "Lucas White", "non-dmci", "0204", 25000, "Released", "2026-10-26"],
  ["TIS-0020", "Rita Co", "rto", "0720", 26000, "Signed", "2026-10-08"],
  ["TIS-0021", "Hana Mori", "dmci", "1115", 32000, "Draft", "2026-11-05"],
  ["TIS-0022", "Paolo Reyes", "rto", "0508", 24000, "Signed", "2026-10-02"],
  ["TIS-0023", "Grace Uy", "dmci", "1603", 29000, "Released", "2026-10-24"],
];

const contracts = createStore<LeaseContract>(
  CONTRACT_ROWS.map(([tisNo, client, track, unit, advanceRental, status, draftedOn], i) => ({
    contractNo: `LC-${String(i + 1).padStart(4, "0")}`,
    tisNo,
    client,
    track,
    unit: `Unit ${unit}`,
    advanceRental,
    status,
    draftedOn,
    releasedOn: status === "Draft" ? null : draftedOn,
    signedOn: status === "Signed" ? draftedOn : null,
    reminded: false,
  })),
);

export const useLeaseContracts = contracts.use;

export function releaseContract(contractNo: string) {
  contracts.update((c) => c.contractNo === contractNo, { status: "Released", releasedOn: toIsoDate(new Date()) });
}

export function remindToSign(contractNo: string) {
  contracts.update((c) => c.contractNo === contractNo, { reminded: true });
}

export function formatPhp(amount: number) {
  return `PHP ${amount.toLocaleString("en-US")}`;
}

/* ---------------------------------------------------------------- Turnover schedule */

export type Clearance = "In progress" | "Cleared";

export interface Turnover {
  tisNo: string;
  client: string;
  track: DocsTrack;
  unit: string;
  contractNo: string;
  clearance: Clearance;
  /** ISO date + "HH:MM", or null when not set. */
  date: string | null;
  time: string | null;
  remarks: string;
  showInPortal: boolean;
}

const TURNOVER_ROWS: [string, string, DocsTrack, string, string, Clearance, string | null][] = [
  ["TIS-0005", "Ben Tan", "rto", "1101", "LC-0003", "In progress", null],
  ["TIS-0007", "Eva Lim", "dmci", "0612", "LC-0006", "Cleared", "2026-11-15"],
  ["TIS-0008", "Gil Yap", "non-dmci", "0901", "LC-0007", "Cleared", "2026-11-20"],
  ["TIS-0012", "Rita Co", "rto", "0720", "LC-0009", "In progress", null],
  ["TIS-0022", "Paolo Reyes", "rto", "0508", "LC-0011", "Cleared", null],
];

const turnovers = createStore<Turnover>(
  TURNOVER_ROWS.map(([tisNo, client, track, unit, contractNo, clearance, date]) => ({
    tisNo,
    client,
    track,
    unit: `Unit ${unit}`,
    contractNo,
    clearance,
    date,
    time: date ? "10:00" : null,
    remarks: "",
    showInPortal: true,
  })),
);

export const useTurnovers = turnovers.use;

export function saveTurnover(tisNo: string, patch: Pick<Turnover, "date" | "time" | "remarks" | "showInPortal">) {
  turnovers.update((t) => t.tisNo === tisNo, patch);
}
