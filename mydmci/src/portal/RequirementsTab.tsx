import { useState } from "react";
import { AnimatePresence } from "motion/react";
import Badge, { type BadgeTone } from "../admin/Badge";
import { PreviewDialog } from "../admin/DocumentsTab";
import { samplePreview } from "./sampleDocs";
import { submitRequirement, type PortalApplication, type ReqStatus, type Requirement } from "./portalData";
import { Alert, UploadButton, secondaryButton } from "./ui";

/**
 * Requirements tab: each document's review status, DICD remarks and the
 * lessee's action (view, replace or upload).
 * Figma: DMCI-SID-Portal, "Lessee flow v2_Application detail_Requirements" 164057:182788.
 */

const STATUS_TONE: Record<ReqStatus, BadgeTone> = {
  Submitted: "info",
  Sufficient: "success",
  Deficient: "error",
  "Not submitted": "gray",
};

const th = "bg-[#fafafa] px-2 py-3 text-left text-xs font-medium uppercase leading-[18px] text-[#414651] first:pl-6 last:pr-6";
const td = "border-0 border-t border-solid border-[#e9eaeb] px-2 py-3.5 text-sm leading-5 first:pl-6 last:pr-6";

export default function RequirementsTab({ app }: { app: PortalApplication }) {
  const [viewing, setViewing] = useState<Requirement | null>(null);
  const deficient = app.requirements.filter((r) => r.status === "Deficient");

  return (
    <div className="flex flex-col gap-5 p-6">
      {deficient.length > 0 && (
        <Alert
          tone="error"
          title={deficient.length === 1 ? "1 document needs your action" : `${deficient.length} documents need your action`}
        >
          {deficient.length === 1
            ? `Upload a new ${deficient[0].short} file so DICD can finish the review.`
            : "Upload new files for the documents marked Deficient so DICD can finish the review."}
        </Alert>
      )}

      <section className="overflow-hidden rounded-xl border border-solid border-[#e9eaeb] bg-white">
        <div className="flex flex-col gap-0.5 px-6 py-5">
          <h3 className="m-0 text-lg font-semibold leading-7 text-[#181d27]">Requirements</h3>
          <p className="m-0 text-sm leading-5 text-[#414651]">
            {app.account === "developer"
              ? "You submit in stages. Upload each document when you have it."
              : "Submit everything together."}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] table-fixed border-collapse">
            <colgroup>
              <col />
              <col style={{ width: 100 + 16 }} />
              <col style={{ width: 200 + 16 }} />
              <col style={{ width: 90 + 32 }} />
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className={`${th} border-0 border-t border-solid border-[#e9eaeb]`}>Document</th>
                <th scope="col" className={`${th} border-0 border-t border-solid border-[#e9eaeb]`}>Status</th>
                <th scope="col" className={`${th} border-0 border-t border-solid border-[#e9eaeb]`}>Remarks</th>
                <th scope="col" className={`${th} border-0 border-t border-solid border-[#e9eaeb] text-right`}>Action</th>
              </tr>
            </thead>
            <tbody>
              {app.requirements.map((r) => (
                <tr key={r.name}>
                  <td className={`${td} font-medium text-[#181d27]`}>{r.name}</td>
                  <td className={td}>
                    <Badge tone={STATUS_TONE[r.status]}>{r.status}</Badge>
                  </td>
                  <td className={`${td} text-[#414651]`}>{r.remarks || "-"}</td>
                  <td className={`${td} text-right`}>
                    {r.status === "Sufficient" ? (
                      <button type="button" aria-label={`View ${r.name}`} onClick={() => setViewing(r)} className={secondaryButton}>
                        View
                      </button>
                    ) : (
                      <UploadButton
                        label={r.status === "Submitted" ? "Replace" : "Upload"}
                        variant={r.status === "Submitted" ? "secondary" : "primary"}
                        srLabel={`${r.status === "Submitted" ? "Replace" : "Upload"} ${r.name}`}
                        onFile={() => submitRequirement(app.tisNo, r.name)}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AnimatePresence>
        {viewing && (
          <PreviewDialog
            key={viewing.name}
            title={viewing.name}
            preview={samplePreview(viewing.name, app)}
            meta={<Badge tone={STATUS_TONE[viewing.status]}>{viewing.status}</Badge>}
            onClose={() => setViewing(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
