import { useSyncExternalStore } from "react";
import type { DocsTrack } from "./docsInData";
import { addDays, toIsoDate } from "./dates";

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

const ROWS: [string, string, DocsTrack, string, CiResult][] = [
  ["TIS-0003", "Peter Cruz", "rto", "2026-10-20", "Pending"],
  ["TIS-0006", "Dan Ong", "dmci", "2026-10-18", "Failed"],
  ["TIS-0007", "Eva Lim", "non-dmci", "2026-10-15", "Passed"],
  ["TIS-0008", "Gil Yap", "rto", "2026-10-14", "Passed"],
  ["TIS-0009", "Sara Kim", "dmci", "2026-10-12", "Pending"],
  ["TIS-0010", "Liam Nguyen", "non-dmci", "2026-10-10", "Failed"],
  ["TIS-0011", "Olivia Chen", "rto", "2026-10-08", "Passed"],
  ["TIS-0012", "Raj Patel", "dmci", "2026-10-06", "Passed"],
  ["TIS-0013", "Nina Rao", "non-dmci", "2026-10-04", "Pending"],
  ["TIS-0014", "Tariq Ali", "rto", "2026-10-02", "Failed"],
  ["TIS-0015", "Sophie Zhang", "non-dmci", "2026-09-30", "Passed"],
  ["TIS-0016", "Mohammed Khan", "non-dmci", "2026-09-28", "Passed"],
  ["TIS-0017", "Ava Brown", "rto", "2026-09-25", "Pending"],
  ["TIS-0018", "Maya Thompson", "dmci", "2026-09-23", "Failed"],
  ["TIS-0019", "Lucas White", "non-dmci", "2026-09-20", "Passed"],
];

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
