import { useMemo, useSyncExternalStore } from "react";
import type { BadgeTone } from "./Badge";
import type { DocsTrack } from "./docsInData";
import { toIsoDate } from "./dates";
import { sampleApp } from "./rtoData";
import { releasePortalContract, usePortalApplications } from "../portal/portalData";

/**
 * Sample lease contracts and turnover schedule until the API is wired in.
 * Changes made in the drawers update these in-memory stores for the session.
 *
 * Client, type and unit come from the shared application list (rtoData).
 * Contracts the client portal also has (TIS-0001, TIS-0005) take their status
 * from the portal store, so a contract the lessee signs there shows Signed
 * here, and releasing one here opens signing there.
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
    update: (match: (item: T) => boolean, change: (item: T) => Partial<T>) => {
      items = items.map((item) => (match(item) ? { ...item, ...change(item) } : item));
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

/** [contract no., TIS no., advance rental, status, drafted on]. Every TIS here is at the Contract stage. */
const CONTRACT_ROWS: [string, string, number, ContractStatus, string][] = [
  ["LC-0001", "TIS-0005", 25000, "Released", "2026-10-30"],
  ["LC-0002", "TIS-0008", 28000, "Released", "2026-10-28"],
  ["LC-0003", "TIS-0011", 24000, "Draft", "2026-11-03"],
  ["LC-0004", "TIS-0012", 30000, "Signed", "2026-10-22"],
  ["LC-0005", "TIS-0015", 22000, "Signed", "2026-10-15"],
  ["LC-0006", "TIS-0016", 27000, "Signed", "2026-10-12"],
  ["LC-0007", "TIS-0019", 25000, "Released", "2026-10-26"],
  ["LC-0008", "TIS-0020", 26000, "Signed", "2026-10-08"],
  ["LC-0009", "TIS-0021", 32000, "Draft", "2026-11-05"],
  ["LC-0010", "TIS-0022", 24000, "Signed", "2026-10-02"],
  ["LC-0098", "TIS-0001", 25000, "Signed", "2026-10-15"],
];

const contracts = createStore<LeaseContract>(
  CONTRACT_ROWS.map(([contractNo, tisNo, advanceRental, status, draftedOn]) => {
    const { client, track, unit } = sampleApp(tisNo);
    return {
      contractNo,
      tisNo,
      client,
      track,
      unit,
      advanceRental,
      status,
      draftedOn,
      releasedOn: status === "Draft" ? null : draftedOn,
      signedOn: status === "Signed" ? draftedOn : null,
      reminded: false,
    };
  }),
);

/** Lease contracts, with the portal's status for the contracts the lessee can sign there. */
export function useLeaseContracts(): LeaseContract[] {
  const items = contracts.use();
  const portal = usePortalApplications();
  return useMemo(
    () =>
      items.map((c) => {
        const p = portal.find((a) => a.tisNo === c.tisNo)?.contract;
        if (!p || p.contractNo !== c.contractNo) return c;
        return {
          ...c,
          status: p.status,
          releasedOn: p.status === "Draft" ? null : c.releasedOn ?? c.draftedOn,
          signedOn: p.signature ? p.signature.signedAt.slice(0, 10) : p.status === "Signed" ? c.signedOn ?? c.draftedOn : null,
        };
      }),
    [items, portal],
  );
}

export function releaseContract(contractNo: string) {
  let tisNo: string | null = null;
  contracts.update(
    (c) => c.contractNo === contractNo,
    (c) => {
      tisNo = c.tisNo;
      return { status: "Released", releasedOn: toIsoDate(new Date()) };
    },
  );
  if (tisNo) releasePortalContract(tisNo, contractNo);
}

export function remindToSign(contractNo: string) {
  contracts.update((c) => c.contractNo === contractNo, () => ({ reminded: true }));
}

export function formatPhp(amount: number) {
  return `PHP ${amount.toLocaleString("en-US")}`;
}

/* ---------------------------------------------------------------- Turnover schedule */

export type Clearance = "In progress" | "Cleared";

/** A turnover date that was replaced, kept so a reschedule never loses the old date. */
export interface PreviousSchedule {
  date: string;
  time: string | null;
  /** ISO date the date was replaced. */
  changedOn: string;
  changedBy: string;
}

export interface Turnover {
  tisNo: string;
  client: string;
  track: DocsTrack;
  unit: string;
  contractNo: string;
  /** Docs-in clearance from DICD. PCG can set the date only once it is Cleared. */
  clearance: Clearance;
  /** ISO date + "HH:MM", or null when not set. */
  date: string | null;
  time: string | null;
  remarks: string;
  showInPortal: boolean;
  /** Earlier dates, newest first. */
  history: PreviousSchedule[];
}

/** [TIS no., contract no., clearance, turnover date]. Rows show only once the contract is Signed. */
const TURNOVER_ROWS: [string, string, Clearance, string | null][] = [
  ["TIS-0001", "LC-0098", "Cleared", "2026-11-15"],
  ["TIS-0005", "LC-0001", "In progress", null],
  ["TIS-0012", "LC-0004", "In progress", null],
  ["TIS-0015", "LC-0005", "Cleared", "2026-11-20"],
  ["TIS-0016", "LC-0006", "Cleared", null],
  ["TIS-0020", "LC-0008", "In progress", null],
  ["TIS-0022", "LC-0010", "Cleared", null],
];

const turnovers = createStore<Turnover>(
  TURNOVER_ROWS.map(([tisNo, contractNo, clearance, date]) => {
    const { client, track, unit } = sampleApp(tisNo);
    return {
      tisNo,
      client,
      track,
      unit,
      contractNo,
      clearance,
      date,
      time: date ? "10:00" : null,
      remarks: "",
      showInPortal: true,
      history: [],
    };
  }),
);

/** Turnovers for signed contracts only: a lessee who signs in the portal appears here. */
export function useTurnovers(): Turnover[] {
  const items = turnovers.use();
  const signed = useLeaseContracts();
  return useMemo(
    () => items.filter((t) => signed.some((c) => c.contractNo === t.contractNo && c.status === "Signed")),
    [items, signed],
  );
}

/** Save the date. When it replaces an earlier date, that date goes into the history. */
export function saveTurnover(
  tisNo: string,
  patch: Pick<Turnover, "date" | "time" | "remarks" | "showInPortal">,
  changedBy: string,
) {
  turnovers.update(
    (t) => t.tisNo === tisNo,
    (t) => {
      const moved = t.date !== null && (t.date !== patch.date || t.time !== patch.time);
      return {
        ...patch,
        history: moved
          ? [{ date: t.date as string, time: t.time, changedOn: toIsoDate(new Date()), changedBy }, ...t.history]
          : t.history,
      };
    },
  );
}
