/**
 * Sample RTO / leasing applications until the API is wired in.
 *
 * This is the one list every admin page reads its client, type and unit
 * from (Docs-in, Credit, Lease Contracts, Turnover), so a TIS number shows the
 * same client everywhere. TIS-0001, 0003, 0005 and 0007 are also the client
 * portal samples (John Doe), so moving between the portal and the admin shows
 * the same application.
 */

export type CustomerType = "Existing" | "New";
export type UnitStatus = "Hold for Lease" | "For Lease" | "Leased" | "Maintenance";
export type SyncStatus = "Synced" | "Pending" | "Failed";
export type Stage = "TIS" | "RA" | "Docs-in" | "Credit" | "Contract";
export type Track = "rto" | "dmci" | "non-dmci";

export interface RtoApplication {
  tisNo: string;
  client: string;
  customerType: CustomerType;
  unit: string;
  project: string;
  seller: string;
  unitStatus: UnitStatus;
  stage: Stage;
  /** Credit investigation failed: the application stopped at Credit and the unit went back to maintenance. */
  deactivated: boolean;
  sync: SyncStatus;
  track: Track;
}

type Row = [string, CustomerType, string, string, string, UnitStatus, Stage | "Deactivated", SyncStatus, Track];

/** One row per TIS number, in order: TIS-0001 first. */
const ROWS: Row[] = [
  ["John Doe", "Existing", "1204", "Almond", "M. Santos", "Leased", "Contract", "Synced", "dmci"],
  ["Mary Reyes", "New", "0912", "Prisma Residences", "T. Nguyen", "Hold for Lease", "RA", "Synced", "dmci"],
  ["John Doe", "Existing", "0815", "Andea", "R. Lim", "For Lease", "Docs-in", "Synced", "rto"],
  ["Ana Lopez", "Existing", "0507", "Satori Residences", "K. Patel", "Hold for Lease", "TIS", "Failed", "rto"],
  ["John Doe", "Existing", "1507", "Allegra Garden Place", "J. Uy", "For Lease", "Contract", "Synced", "rto"],
  ["Dan Ong", "New", "2210", "Kai Garden Residences", "D. Kim", "Maintenance", "Deactivated", "Synced", "dmci"],
  ["John Doe", "Existing", "1803", "Almond", "A. Reyes", "For Lease", "Credit", "Synced", "non-dmci"],
  ["Gil Yap", "New", "0901", "Alder Residences", "C. Cruz", "For Lease", "Contract", "Synced", "rto"],
  ["Sara Kim", "New", "0712", "Prisma Residences", "L. Garcia", "For Lease", "Docs-in", "Pending", "dmci"],
  ["Liam Nguyen", "Existing", "2005", "Satori Residences", "P. Tan", "Maintenance", "Deactivated", "Synced", "non-dmci"],
  ["Olivia Chen", "New", "0305", "Allegra Garden Place", "S. Flores", "For Lease", "Contract", "Synced", "rto"],
  ["Raj Patel", "New", "1408", "Kai Garden Residences", "F. Chen", "Leased", "Contract", "Synced", "dmci"],
  ["Nina Rao", "Existing", "0921", "Alder Residences", "E. Johnson", "For Lease", "Docs-in", "Pending", "non-dmci"],
  ["Tariq Ali", "New", "1604", "Allegra Garden Place", "H. Thompson", "Maintenance", "Deactivated", "Synced", "rto"],
  ["Sophie Zhang", "Existing", "0717", "Satori Residences", "O. Martinez", "Leased", "Contract", "Synced", "non-dmci"],
  ["Mohammed Khan", "New", "1922", "Prisma Residences", "N. Brown", "Leased", "Contract", "Synced", "non-dmci"],
  ["Ava Brown", "New", "0756", "Andea", "G. Walker", "For Lease", "Docs-in", "Synced", "rto"],
  ["Maya Thompson", "Existing", "0853", "Kai Garden Residences", "J. Scott", "For Lease", "Credit", "Synced", "dmci"],
  ["Lucas White", "New", "0204", "Alder Residences", "B. Ramos", "For Lease", "Contract", "Synced", "non-dmci"],
  ["Rita Co", "Existing", "0720", "Allegra Garden Place", "V. Aquino", "Leased", "Contract", "Synced", "rto"],
  ["Hana Mori", "New", "1115", "Prisma Residences", "M. Santos", "For Lease", "Contract", "Synced", "dmci"],
  ["Paolo Reyes", "New", "0508", "Andea", "T. Nguyen", "Leased", "Contract", "Synced", "rto"],
  ["Ella Bautista", "New", "0634", "Alder Residences", "R. Lim", "Hold for Lease", "RA", "Failed", "rto"],
  ["Isabel Lim", "New", "1412", "Satori Residences", "L. Garcia", "Hold for Lease", "TIS", "Pending", "dmci"],
];

export const RTO_APPLICATIONS: RtoApplication[] = ROWS.map(
  ([client, customerType, unit, project, seller, unitStatus, stage, sync, track], i) => ({
    tisNo: `TIS-${String(i + 1).padStart(4, "0")}`,
    client,
    customerType,
    unit: `Unit ${unit}`,
    project,
    seller,
    unitStatus,
    stage: stage === "Deactivated" ? "Credit" : stage,
    deactivated: stage === "Deactivated",
    sync,
    track,
  }),
);

/** The shared record for a TIS number. Every sample list is built from this, so it always exists. */
export function sampleApp(tisNo: string): RtoApplication {
  const app = RTO_APPLICATIONS.find((a) => a.tisNo === tisNo);
  if (!app) throw new Error(`No sample application ${tisNo}`);
  return app;
}

const STAGE_ORDER: Stage[] = ["TIS", "RA", "Docs-in", "Credit", "Contract"];

/** Applications that have reached a stage (deactivated ones stay at Credit). */
export function appsFrom(stage: Stage): RtoApplication[] {
  return RTO_APPLICATIONS.filter((a) => STAGE_ORDER.indexOf(a.stage) >= STAGE_ORDER.indexOf(stage));
}

/** Stage text for lists: a failed credit check reads "Deactivated". */
export function stageLabel(app: RtoApplication) {
  return app.deactivated ? "Deactivated" : app.stage;
}

/** Extra fields shown on the TIS details page (sample values). */
export interface RtoApplicationDetails extends RtoApplication {
  email: string;
  birthday: string;
  composition: string;
  mydmciAccount: string;
  d365Customer: string;
  checkResult: string;
  crf: string;
  holding: string;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function getApplicationDetails(tisNo: string): RtoApplicationDetails | undefined {
  const index = RTO_APPLICATIONS.findIndex((row) => row.tisNo === tisNo);
  if (index < 0) return undefined;
  const row = RTO_APPLICATIONS[index];
  const n = index + 1;
  const existing = row.customerType === "Existing";
  return {
    ...row,
    email: `${row.client.toLowerCase().replace(/\s+/g, ".")}@example.com`,
    birthday: `${MONTHS[index % 12]} ${((index * 7) % 27) + 1}, ${1985 + (index % 12)}`,
    composition: `${row.client} (sole applicant)`,
    mydmciAccount: existing ? "Existing (signed)" : "New (invite sent)",
    d365Customer: row.sync === "Synced" ? "Synced Account" : row.sync === "Pending" ? "Sync in progress" : "Not synced",
    checkResult: existing ? "Matched on email, birthday and name" : "No match found, new customer",
    crf: `CRF-${String(n).padStart(4, "0")}`,
    holding: `HLD-${String(n).padStart(3, "0")}`,
  };
}
