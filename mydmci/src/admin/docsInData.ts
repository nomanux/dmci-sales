import { useSyncExternalStore } from "react";
import type { BadgeTone } from "./Badge";
import { appsFrom } from "./rtoData";

/**
 * Sample Docs-in Review data until the API is wired in. Reviews saved in the
 * drawer update this in-memory store, so the list and the details page stay
 * in step for the session.
 */

export type DocsTrack = "rto" | "dmci" | "non-dmci";
export type DocStatus = "Sufficient" | "Deficient" | "Submitted";

export interface DocsInDocument {
  name: string;
  version: string;
  status: DocStatus;
  file: string;
  remarks: string;
}

export interface DocsInApplication {
  tisNo: string;
  client: string;
  track: DocsTrack;
  documents: DocsInDocument[];
}

export const TRACK_LABEL: Record<DocsTrack, string> = {
  rto: "RTO",
  dmci: "DMCI owned",
  "non-dmci": "Non-DMCI",
};

export const TRACK_TONE: Record<DocsTrack, BadgeTone> = {
  rto: "purple",
  dmci: "indigo",
  "non-dmci": "gray",
};

/** Status colours in the Docs-in designs; Submitted is brand blue here. */
export const STATUS_TONE: Record<DocStatus, BadgeTone> = {
  Sufficient: "success",
  Deficient: "error",
  Submitted: "brand",
};

const DOC_NAMES = [
  "Reservation Agreement",
  "Valid IDs, 3 specimen signatures",
  "Tenant Information Sheet",
  "Proof of reservation payment",
  "Proof of income",
];

const SAMPLE_REMARKS: Record<string, string> = {
  "Valid IDs, 3 specimen signatures":
    "Signatures do not match the specimen on file. Please resubmit with 3 clear specimen signatures.",
};

const STATUS_CODE: Record<string, DocStatus> = { S: "Sufficient", D: "Deficient", U: "Submitted" };

function slug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/**
 * Documents still under review, one letter per document: S sufficient,
 * D deficient, U submitted. Applications past Docs-in have every document
 * Sufficient (RTO: 5 documents, leasing: 4). TIS-0003 matches the client
 * portal sample: Valid IDs Deficient, payment proof waiting.
 */
const IN_REVIEW: Record<string, string> = {
  "TIS-0003": "SDSU",
  "TIS-0009": "SUSSU",
  "TIS-0013": "UU",
  "TIS-0017": "SU",
};

/** Client, type and unit come from the shared application list. */
let applications: DocsInApplication[] = appsFrom("Docs-in").map(({ tisNo, client, track }) => ({
  tisNo,
  client,
  track,
  documents: (IN_REVIEW[tisNo] ?? "S".repeat(track === "rto" ? 5 : 4)).split("").map((code, i) => {
    const name = DOC_NAMES[i];
    const status = STATUS_CODE[code];
    const version = status === "Deficient" ? "v2" : "v1";
    return {
      name,
      version,
      status,
      file: `${slug(name)}-${version}.pdf`,
      remarks: status === "Deficient" ? SAMPLE_REMARKS[name] ?? "Document is unclear or incomplete. Please resubmit." : "",
    };
  }),
}));

/** Overall status: any deficient document wins, then any still waiting for review. */
export function applicationStatus(app: DocsInApplication): DocStatus {
  if (app.documents.some((d) => d.status === "Deficient")) return "Deficient";
  if (app.documents.some((d) => d.status === "Submitted")) return "Submitted";
  return "Sufficient";
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useDocsInApplications() {
  return useSyncExternalStore(subscribe, () => applications);
}

export function saveFindings(tisNo: string, docName: string, status: "Sufficient" | "Deficient", remarks: string) {
  applications = applications.map((app) =>
    app.tisNo !== tisNo
      ? app
      : {
          ...app,
          documents: app.documents.map((d) =>
            d.name === docName ? { ...d, status, remarks: status === "Deficient" ? remarks.trim() : "" } : d,
          ),
        },
  );
  listeners.forEach((l) => l());
}
