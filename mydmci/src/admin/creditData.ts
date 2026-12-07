import { useSyncExternalStore } from "react";
import type { DocsTrack } from "./docsInData";
import { addDays, toIsoDate } from "./dates";
import { appsFrom } from "./rtoData";

/**
 * Sample Credit Review data until the API is wired in. Results recorded in
 * the drawer update this in-memory store for the session.
 */

export type CiResult = "Pending" | "Passed" | "Failed";

export interface CreditApplication {
  tisNo: string;
  client: string;
  track: DocsTrack;
  /** ISO date the CI was requested. */
  requested: string;
  /** ISO date the request was sent to Credit. */
  sentToCredit: string;
  result: CiResult;
  remarks: string;
  savedBy: string | null;
  /** ISO date the result was saved. */
  savedOn: string | null;
  endorsementSent: boolean;
}

export { formatDate } from "./dates";

const FAILED_REMARKS = "Income could not be verified with the employer.";

/**
 * Every application that reached Credit, from the shared list: still at
 * Credit = Pending, moved on to Contract = Passed, deactivated = Failed.
 */
const ROWS = appsFrom("Credit").map((app) => {
  const result: CiResult = app.deactivated ? "Failed" : app.stage === "Contract" ? "Passed" : "Pending";
  const requested = addDays("2026-09-10", Number(app.tisNo.slice(4)) * 2);
  return [app.tisNo, app.client, app.track, requested, result] as const;
});

let applications: CreditApplication[] = ROWS.map(([tisNo, client, track, requested, result]) => {
  const decided = result !== "Pending";
  return {
    tisNo,
    client,
    track,
    requested,
    sentToCredit: addDays(requested, 2),
    result,
    remarks: result === "Passed" ? "No issues found." : result === "Failed" ? FAILED_REMARKS : "",
    savedBy: decided ? "Olivia Rhye" : null,
    savedOn: decided ? addDays(requested, 7) : null,
    endorsementSent: false,
  };
});

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function update(tisNo: string, patch: Partial<CreditApplication>) {
  applications = applications.map((a) => (a.tisNo === tisNo ? { ...a, ...patch } : a));
  listeners.forEach((l) => l());
}

export function useCreditApplications() {
  return useSyncExternalStore(subscribe, () => applications);
}

export function saveCiResult(tisNo: string, result: "Passed" | "Failed", remarks: string) {
  update(tisNo, {
    result,
    remarks: remarks.trim(),
    savedBy: "Olivia Rhye",
    savedOn: toIsoDate(new Date()),
  });
}

export function sendEndorsementForm(tisNo: string) {
  update(tisNo, { endorsementSent: true });
}
