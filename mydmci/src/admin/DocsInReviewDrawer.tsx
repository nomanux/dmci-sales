import { useId, useState } from "react";
import Button from "@/Button";
import Badge from "./Badge";
import SideDrawer, { DotBadge, Radio } from "./SideDrawer";
import { STATUS_TONE, TRACK_LABEL, type DocsInApplication, type DocsInDocument } from "./docsInData";

/**
 * Side drawer for reviewing one Docs-in document: preview, a
 * Sufficient / Deficient finding and correction remarks.
 * Figma: DMCI-SID-Portal, "Documents Review" drawer 164005:151936.
 */

type Finding = "Sufficient" | "Deficient";

/** Small placeholder page standing in for the uploaded file. */
function FileThumbnail() {
  return (
    <div
      aria-hidden
      className="flex h-[108px] w-[84px] flex-col items-start gap-1.5 rounded-[3px] bg-white px-2.5 py-3 drop-shadow-[0_1px_1.5px_rgba(10,13,18,0.1)]"
    >
      <span className="h-1.5 w-10 rounded-full bg-[#c7d7fe]" />
      {[64, 57.6, 60.8, 44.8, 54.4, 38.4].map((w) => (
        <span key={w} className="h-[3px] rounded-full bg-[#e9eaeb]" style={{ width: w }} />
      ))}
      <span className="mt-auto h-2.5 w-[34px] self-end rounded-[2px] border border-dashed border-[#8cadf2]" />
    </div>
  );
}

export default function DocsInReviewDrawer({
  app,
  doc,
  onClose,
  onSave,
}: {
  app: DocsInApplication;
  doc: DocsInDocument;
  onClose: () => void;
  onSave: (finding: Finding, remarks: string) => void;
}) {
  const [finding, setFinding] = useState<Finding | null>(doc.status === "Submitted" ? null : doc.status);
  const [remarks, setRemarks] = useState(doc.remarks);
  const groupName = useId();
  const remarksId = useId();
  const needsRemarks = finding === "Deficient";
  const canSave = finding !== null && (!needsRemarks || remarks.trim().length > 0);

  return (
    <SideDrawer
      title="Documents Review"
      badge={
        doc.status === "Submitted" ? (
          <DotBadge tone="warning">Pending</DotBadge>
        ) : (
          <Badge tone={STATUS_TONE[doc.status]}>{doc.status}</Badge>
        )
      }
      subtitle={`${app.tisNo} · ${app.client} · ${TRACK_LABEL[app.track]}`}
      closeLabel="Close document review"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="md" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="md" className="flex-1" disabled={!canSave} onClick={() => finding && onSave(finding, remarks)}>
            Save Findings
          </Button>
        </>
      }
    >
      <div className="flex h-60 shrink-0 flex-col items-center justify-center gap-2.5 rounded-lg border border-solid border-[#e9eaeb] bg-[#f5f5f5] px-4">
        <FileThumbnail />
        <p className="m-0 max-w-full truncate text-xs leading-[18px] text-[#535862]">{doc.file}</p>
      </div>

      <div role="radiogroup" aria-label={`Finding for ${doc.name}`} className="flex gap-6">
        <Radio name={groupName} value="Sufficient" checked={finding === "Sufficient"} onChange={setFinding} />
        <Radio name={groupName} value="Deficient" checked={finding === "Deficient"} onChange={setFinding} />
      </div>

      {needsRemarks && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={remarksId} className="flex items-center gap-0.5 text-sm font-medium leading-5 text-[#414651]">
            Correction Remarks
            <span className="text-[#10398e]" aria-hidden>
              *
            </span>
          </label>
          <textarea
            id={remarksId}
            required
            rows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Tell the client what to correct"
            className="min-h-[88px] w-full resize-y rounded-lg border border-solid border-[#d5d7da] bg-white px-3.5 py-3 font-sans text-base leading-6 text-[#181d27] shadow-[0_1px_1px_rgba(10,13,18,0.05)] outline-none placeholder:text-[#717680] focus:border-[#2b68e5] focus:ring-4 focus:ring-[#1448b3]/10"
          />
          <p className="m-0 text-sm leading-5 text-[#535862]">The client is notified to resubmit.</p>
        </div>
      )}
    </SideDrawer>
  );
}
