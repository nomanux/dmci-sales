import { useState } from "react";
import { AnimatePresence } from "motion/react";
import Badge, { type BadgeTone } from "../admin/Badge";
import { PreviewDialog } from "../admin/DocumentsTab";
import { samplePreview } from "./sampleDocs";
import { formatDate, originalLabel, submitOriginal, type Original, type PmoItem, type PortalApplication } from "./portalData";
import { Alert, BrandCard, UploadButton, primaryButton, secondaryButton } from "./ui";

/**
 * Docs-in: Original Copies tab. Paper originals to hand in (deposits paid
 * online), plus the PMO / PCG / Leasing move-in requirements.
 * Figma: DMCI-SID-Portal, "Lessee flow v2_Application detail_Original copies" 164057:183148.
 */

const LABEL_TONE: Record<string, BadgeTone> = {
  Verified: "success",
  Paid: "success",
  "Copy uploaded": "info",
  "Payment pending": "info",
  "Not submitted": "gray",
  "Not paid": "gray",
};

/** One line under the document name: what happens next with the hard copy. */
function hardCopyNote(o: Original) {
  if (o.kind !== "file") return null;
  if (o.status === "Submitted") return { text: "Bring the original to the DMCI office", tone: "text-[#b54708]" };
  if (o.status === "Received" && o.hardCopy) return { text: `Original received ${formatDate(o.hardCopy.receivedAt.slice(0, 10))}`, tone: "text-[#067647]" };
  return null;
}

/** Ring showing how many PMO items are done (Figma "Group 7"). */
function ProgressRing({ done, total }: { done: number; total: number }) {
  const r = 18.3;
  const c = 2 * Math.PI * r;
  const fraction = total ? done / total : 0;
  return (
    <svg width={41} height={41} viewBox="0 0 41 41" aria-hidden className="block shrink-0 -rotate-90">
      <circle cx={20.5} cy={20.5} r={r} fill="none" stroke="#e9eaeb" strokeWidth={4.4} />
      {fraction > 0 && (
        <circle
          cx={20.5}
          cy={20.5}
          r={r}
          fill="none"
          stroke="#1856d7"
          strokeWidth={4.4}
          strokeLinecap="round"
          strokeDasharray={`${c * fraction} ${c}`}
        />
      )}
    </svg>
  );
}

function PmoStatus({ done }: { done: boolean }) {
  return (
    <span
      className={`inline-flex h-[23px] items-center gap-1.5 rounded-full border border-solid px-[9px] text-[13px] font-medium leading-[13px] ${
        done ? "border-[#75e0a7] text-[#067647]" : "border-[#fdbb45] text-[#d95d00]"
      }`}
    >
      <span aria-hidden className={`size-1.5 rounded-full ${done ? "bg-[#17b26a]" : "bg-[#e26b00]"}`} />
      {done ? "Done" : "In progress"}
    </span>
  );
}

function PmoCard({ items }: { items: PmoItem[] }) {
  const done = items.filter((i) => i.done).length;
  const left = items.length - done;
  return (
    <BrandCard title="PMO Requirements">
      <div className="flex items-center gap-4 border-0 border-b border-solid border-[#e9eaeb] p-3">
        <ProgressRing done={done} total={items.length} />
        <div className="flex flex-col">
          <span className="text-sm font-medium leading-5 text-[#252a34]">
            {done} of {items.length} done
          </span>
          <span className="text-[13px] leading-[18px] text-[#667085]">
            {left === 0 ? "All done" : left === items.length ? `All ${left} in progress` : `${left} in progress`}
          </span>
        </div>
      </div>
      <ul className="m-0 flex list-none flex-col px-3 py-0">
        {items.map((item) => (
          <li key={item.code} className="flex min-h-[70px] items-start gap-3 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e7efff] text-xs font-bold leading-[18px] text-[#174694]">
              {item.code}
            </span>
            <div className="flex min-w-0 flex-col items-start">
              <span className="text-sm font-semibold leading-5 text-[#414651]">{item.title}</span>
              {item.team && <span className="text-[13px] leading-[18px] text-[#667085]">{item.team}</span>}
              <span className="pt-1.5">
                <PmoStatus done={item.done} />
              </span>
            </div>
          </li>
        ))}
      </ul>
    </BrandCard>
  );
}

const th = "h-11 border-0 border-b border-solid border-[#e9eaeb] bg-[#fafafa] px-5 text-left text-xs font-semibold uppercase leading-[18px] text-[#717680]";
const td = "h-[60px] border-0 border-b border-solid border-[#e9eaeb] px-5 py-3 text-sm leading-5";

export default function OriginalCopiesTab({ app }: { app: PortalApplication }) {
  const [viewing, setViewing] = useState<Original | null>(null);

  if (app.account === "enrolled") {
    return (
      <div className="p-6">
        <Alert tone="brand" title="Not needed for your account">
          Enrolled accounts submit everything together, so there are no original copies to hand in separately.
        </Alert>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 p-6">
      <Alert tone="brand" title="Upload a copy, then bring the original">
        Upload a photo or scan of each document here. Then hand in the paper original at the DMCI office. A document is
        verified once our staff receive the original.
      </Alert>

      <div className="flex flex-col items-start gap-5 xl:flex-row">
        <BrandCard title="Original Copies to Submit" className="w-full xl:w-[473px] xl:shrink-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[440px] table-fixed border-collapse">
              <colgroup>
                <col />
                <col style={{ width: 136 }} />
                <col style={{ width: 116 }} />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col" className={th}>Document</th>
                  <th scope="col" className={th}>Status</th>
                  <th scope="col" className={`${th} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {app.originals.map((o) => (
                  <tr key={o.name} className="[&:last-child>td]:border-b-0">
                    <td className={`${td} font-medium text-[#181d27]`}>
                      <span className={`inline-flex items-center gap-2 ${o.rtoOnly ? "whitespace-nowrap" : ""}`}>
                        {o.name}
                        {o.rtoOnly && (
                          <span className="rounded-md border border-solid border-[#d9d6fe] bg-[#f4f3ff] px-1.5 py-0.5 text-xs font-medium leading-[18px] text-[#5925dc]">
                            RTO Only
                          </span>
                        )}
                      </span>
                      {hardCopyNote(o) && (
                        <span className={`block text-xs font-normal leading-[18px] ${hardCopyNote(o)!.tone}`}>{hardCopyNote(o)!.text}</span>
                      )}
                    </td>
                    <td className={`${td} pr-0`}>
                      <Badge tone={LABEL_TONE[originalLabel(o)]}>{originalLabel(o)}</Badge>
                    </td>
                    <td className={`${td} pl-0 text-right`}>
                      {o.status !== "Not Received" ? (
                        <button type="button" aria-label={`View ${o.name}`} onClick={() => setViewing(o)} className={secondaryButton}>
                          View
                        </button>
                      ) : o.kind === "pay" ? (
                        <button
                          type="button"
                          aria-label={`Pay ${o.name} now`}
                          onClick={() => submitOriginal(app.tisNo, o.name, "Submitted")}
                          className={primaryButton}
                        >
                          Pay Now
                        </button>
                      ) : (
                        <UploadButton srLabel={`Upload ${o.name}`} onFile={() => submitOriginal(app.tisNo, o.name, "Submitted")} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </BrandCard>

        <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
          <PmoCard items={app.pmo} />
          <Alert tone="brand" compact>
            The original copies are collected from the client. Enrolled accounts do not use this screen because they submit
            everything simultaneously.
          </Alert>
        </div>
      </div>

      <AnimatePresence>
        {viewing && (
          <PreviewDialog
            key={viewing.name}
            title={viewing.name}
            preview={samplePreview(viewing.name, app)}
            meta={<Badge tone={LABEL_TONE[originalLabel(viewing)]}>{originalLabel(viewing)}</Badge>}
            onClose={() => setViewing(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
