import { useState } from "react";
import { AnimatePresence } from "motion/react";
import Badge, { type BadgeTone } from "./Badge";
import { PreviewDialog } from "./DocumentsTab";
import { samplePreview } from "../portal/sampleDocs";
import {
  confirmDeposit,
  formatDateTime,
  originalLabel,
  setHardCopyReceived,
  usePortalApplications,
  type Original,
} from "../portal/portalData";
import eye from "../assets/icons/eye.svg";

/**
 * Docs-in original copies, staff side. The client uploads a soft copy in the
 * portal. Staff compare it with the paper original at the office and tick
 * Received. Only then is the document Verified.
 * Reads the same store as the client portal, so a tick here shows there.
 */

/** Signed-in admin, until real sign-in is wired in. */
const STAFF = "Olivia Rhye";

type RowState = "pending" | "verified" | "missing";

const STATE: Record<RowState, { label: string; tone: BadgeTone }> = {
  pending: { label: "Original pending", tone: "warning" },
  verified: { label: "Verified", tone: "success" },
  missing: { label: "Not uploaded", tone: "gray" },
};

function rowState(o: Original): RowState {
  if (o.status === "Received") return "verified";
  return o.copyUploadedAt ? "pending" : "missing";
}

/** "Oct 28" for this year, "Oct 28, 2025" otherwise. Full date and time in the tooltip. */
function shortDate(iso: string) {
  const d = new Date(iso);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(sameYear ? {} : { year: "numeric" }) });
}

const th = "h-10 border-0 border-b border-solid border-[#e9eaeb] bg-[#fafafa] px-4 text-left text-xs font-semibold leading-[18px] text-[#717680]";
const td = "h-14 border-0 border-b border-solid border-[#e9eaeb] px-4 text-sm leading-5";

export default function OriginalCopiesReview({ tisNo }: { tisNo: string }) {
  const app = usePortalApplications().find((a) => a.tisNo === tisNo);
  const [viewing, setViewing] = useState<Original | null>(null);

  // Original copies start at the contract stage, for developer accounts only.
  if (!app || app.account !== "developer" || !app.contract || app.originals.length === 0) return null;

  // Kept in checklist order: a ticked row must not jump away under the pointer.
  const files = app.originals.filter((o) => o.kind === "file");
  const deposits = app.originals.filter((o) => o.kind === "pay");
  const verified = files.filter((o) => rowState(o) === "verified").length;
  const pending = files.filter((o) => rowState(o) === "pending").length;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 text-lg font-semibold leading-7 text-[#181d27]">Original copies</h2>
          <p className="m-0 text-sm leading-5 text-[#535862]">
            Tick Received after you check the paper original against the soft copy.
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <p className="m-0 text-sm font-medium leading-5 text-[#414651]">
            {verified} of {files.length} verified{pending > 0 && <span className="text-[#b54708]"> · {pending} waiting for you</span>}
          </p>
          <div
            role="progressbar"
            aria-label="Original copies verified"
            aria-valuemin={0}
            aria-valuemax={files.length}
            aria-valuenow={verified}
            className="h-1.5 w-[200px] overflow-hidden rounded-full bg-[#e9eaeb]"
          >
            <div className="h-full rounded-full bg-[#17b26a] transition-[width] duration-300" style={{ width: `${(verified / files.length) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-solid border-[#e9eaeb] bg-white">
        <table className="w-full min-w-[720px] table-fixed border-collapse">
          <colgroup>
            <col />
            <col style={{ width: 150 }} />
            <col style={{ width: 230 }} />
            <col style={{ width: 150 }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className={th}>Document</th>
              <th scope="col" className={th}>Soft copy</th>
              <th scope="col" className={th}>Hard copy</th>
              <th scope="col" className={th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {files.map((o) => {
              const state = rowState(o);
              return (
                <tr key={o.name} className={`[&:last-child>td]:border-b-0 ${state === "pending" ? "bg-[#fffcf5]" : ""}`}>
                  <td className={`${td} font-medium text-[#181d27]`}>
                    {o.name}
                    {o.rtoOnly && <span className="ml-2 text-xs font-medium text-[#5925dc]">RTO only</span>}
                  </td>
                  <td className={td}>
                    {o.copyUploadedAt ? (
                      <button
                        type="button"
                        onClick={() => setViewing(o)}
                        aria-label={`View soft copy of ${o.name}, uploaded ${formatDateTime(o.copyUploadedAt)}`}
                        title={`Uploaded ${formatDateTime(o.copyUploadedAt)}`}
                        className="-ml-2 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-transparent px-2 text-sm font-medium text-[#10398e] hover:bg-[#f5f8ff]"
                      >
                        <img src={eye} alt="" width={20} height={20} className="block size-5" />
                        {shortDate(o.copyUploadedAt)}
                      </button>
                    ) : (
                      <span className="text-[#a4a7ae]">-</span>
                    )}
                  </td>
                  <td className={td}>
                    {o.copyUploadedAt ? (
                      <label
                        className="inline-flex cursor-pointer items-center gap-2 text-[#414651]"
                        title={o.hardCopy ? `Received by ${o.hardCopy.receivedBy}, ${formatDateTime(o.hardCopy.receivedAt)}` : undefined}
                      >
                        <input
                          type="checkbox"
                          className="size-4 shrink-0 accent-[#10398e]"
                          checked={state === "verified"}
                          onChange={(e) => setHardCopyReceived(app.tisNo, o.name, e.target.checked ? STAFF : null)}
                        />
                        {o.hardCopy ? (
                          <span>
                            Received <span className="text-[#717680]">· {o.hardCopy.receivedBy.split(" ")[0]}, {shortDate(o.hardCopy.receivedAt)}</span>
                          </span>
                        ) : (
                          <span>Received</span>
                        )}
                      </label>
                    ) : (
                      <span className="text-[#a4a7ae]">Waiting for upload</span>
                    )}
                  </td>
                  <td className={td}>
                    <Badge tone={STATE[state].tone}>{STATE[state].label}</Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {deposits.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="m-0 text-sm font-medium leading-5 text-[#414651]">
            Deposits <span className="font-normal text-[#535862]">(paid online, no paper copy). Confirm once Treasury sees the payment.</span>
          </p>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {deposits.map((d) => (
              <li key={d.name} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-5 text-[#535862]">
                <span className="min-w-[200px] text-[#181d27]">{d.name}</span>
                <Badge tone={d.status === "Received" ? "success" : d.status === "Submitted" ? "info" : "gray"}>{originalLabel(d)}</Badge>
                {d.status === "Submitted" && (
                  <span className="inline-flex gap-1">
                    <button
                      type="button"
                      onClick={() => confirmDeposit(app.tisNo, d.name, true)}
                      className="inline-flex h-8 cursor-pointer items-center rounded-lg border-0 bg-transparent px-3 text-xs font-medium leading-[18px] text-[#10398e] hover:bg-[#f5f8ff]"
                    >
                      Confirm payment<span className="sr-only"> for {d.name}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => confirmDeposit(app.tisNo, d.name, false)}
                      className="inline-flex h-8 cursor-pointer items-center rounded-lg border-0 bg-transparent px-3 text-xs font-medium leading-[18px] text-[#b42318] hover:bg-[#fef3f2]"
                    >
                      Not received<span className="sr-only"> for {d.name}</span>
                    </button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <AnimatePresence>
        {viewing && (
          <PreviewDialog
            key={viewing.name}
            title={`${viewing.name} · soft copy`}
            preview={samplePreview(viewing.name, app)}
            meta={<Badge tone={STATE[rowState(viewing)].tone}>{STATE[rowState(viewing)].label}</Badge>}
            onClose={() => setViewing(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
