import { useId, useState, type ReactNode } from "react";
import Button from "@/Button";
import Badge from "./Badge";
import SideDrawer, { DotBadge, Radio } from "./SideDrawer";
import { TRACK_LABEL, TRACK_TONE } from "./docsInData";
import { formatDate, type CiResult, type CreditApplication } from "./creditData";
import bell01 from "../assets/icons/bell-01-20.svg";
import checkCircle from "../assets/icons/check-circle-success.svg";
import alertCircle from "../assets/icons/alert-circle-error.svg";

/**
 * "Record CI result" drawer on Credit Review: record a Passed / Failed
 * result, then show it with the next step.
 * Figma: DMCI-SID-Portal, Credit Review drawers 163988:137981 (pending),
 * 163988:138380 (passed) and 163988:138578 (failed).
 */

const RESULT_TONE: Record<CiResult, "warning" | "success" | "error"> = {
  Pending: "warning",
  Passed: "success",
  Failed: "error",
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-1">
      <dt className="text-xs leading-[18px] text-[#4b5563]">{label}</dt>
      <dd className="m-0 text-sm font-medium leading-5 text-[#111827]">{children}</dd>
    </div>
  );
}

function Note({ tone, title, children }: { tone: "success" | "error"; title: string; children: ReactNode }) {
  const success = tone === "success";
  return (
    <div
      role="status"
      className={`flex items-start gap-2.5 rounded-lg px-3.5 py-3 text-sm leading-5 ${
        success ? "bg-[#dcfae6] text-[#079455]" : "bg-[#fef3f2] text-[#d92d20]"
      }`}
    >
      <img src={success ? checkCircle : alertCircle} alt="" width={18} height={18} className="mt-px block size-[18px] shrink-0" />
      <div className={`flex min-w-0 flex-1 flex-col ${success ? "gap-0.5" : "gap-1.5"}`}>
        <p className="m-0 font-semibold">{title}</p>
        <p className="m-0">{children}</p>
      </div>
    </div>
  );
}

export default function CreditReviewDrawer({
  app,
  onClose,
  onSave,
  onSendEndorsement,
}: {
  app: CreditApplication;
  onClose: () => void;
  onSave: (result: "Passed" | "Failed", remarks: string) => void;
  onSendEndorsement: () => void;
}) {
  const [choice, setChoice] = useState<"Passed" | "Failed" | null>(null);
  const [remarks, setRemarks] = useState("");
  const groupName = useId();
  const remarksId = useId();
  const pending = app.result === "Pending";

  const footer = pending ? (
    <>
      <Button variant="secondary" size="md" className="flex-1" onClick={onClose}>
        Cancel
      </Button>
      <Button variant="primary" size="md" className="flex-1" disabled={!choice} onClick={() => choice && onSave(choice, remarks)}>
        Save Result
      </Button>
    </>
  ) : app.result === "Failed" ? (
    <>
      <Button variant="secondary" size="md" className="flex-1" onClick={onClose}>
        Cancel
      </Button>
      <Button variant="primary" size="md" className="flex-1" disabled={app.endorsementSent} onClick={onSendEndorsement}>
        {app.endorsementSent ? "Endorsement form sent" : "Send endorsement form"}
      </Button>
    </>
  ) : (
    <Button variant="secondary" size="md" className="flex-1" onClick={onClose}>
      Close
    </Button>
  );

  return (
    <SideDrawer
      title="Record CI result"
      badge={<DotBadge tone={RESULT_TONE[app.result]}>{app.result}</DotBadge>}
      subtitle={`${app.tisNo} · ${app.client}`}
      closeLabel="Close CI result"
      onClose={onClose}
      footer={footer}
    >
      <dl className="m-0 grid grid-cols-2 gap-5 rounded-xl border border-solid border-[#e9eaeb] bg-[#fafafa] p-5">
        <Field label="Application">{app.tisNo}</Field>
        <Field label="Client">{app.client}</Field>
        <Field label="Type">
          <Badge tone={TRACK_TONE[app.track]}>{TRACK_LABEL[app.track]}</Badge>
        </Field>
        <Field label="CI requested">{formatDate(app.requested)}</Field>
      </dl>

      <p className="m-0 flex items-center gap-2.5 text-xs leading-[18px] text-[#717680]">
        <img src={bell01} alt="" width={20} height={20} className="block size-5 shrink-0" />
        CI request sent to Credit on {formatDate(app.sentToCredit)}
      </p>

      {pending ? (
        <>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <p id={`${groupName}-label`} className="m-0 text-sm font-medium leading-5 text-[#181d27]">
                CI result
              </p>
              <p className="m-0 text-xs leading-[18px] text-[#717680]">
                The credit investigation happens outside myDMCIHomes. Record the result here.
              </p>
            </div>
            <div role="radiogroup" aria-labelledby={`${groupName}-label`} className="flex gap-6">
              <Radio name={groupName} value="Passed" checked={choice === "Passed"} onChange={setChoice} />
              <Radio name={groupName} value="Failed" checked={choice === "Failed"} onChange={setChoice} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={remarksId} className="text-sm font-medium leading-5 text-[#414651]">
              Remarks <span className="text-[#717680]">(optional)</span>
            </label>
            <textarea
              id={remarksId}
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Add remarks for C&C and the seller"
              className="min-h-[88px] w-full resize-y rounded-lg border border-solid border-[#d5d7da] bg-white px-3.5 py-3 font-sans text-base leading-6 text-[#181d27] shadow-[0_1px_1px_rgba(10,13,18,0.05)] outline-none placeholder:text-[#717680] focus:border-[#2b68e5] focus:ring-4 focus:ring-[#1448b3]/10"
            />
          </div>
        </>
      ) : (
        <>
          <dl className="m-0 grid grid-cols-[88px_1fr] items-center gap-x-2 gap-y-2 text-sm leading-5">
            <dt className="text-[#535862]">Result</dt>
            <dd className="m-0">
              <DotBadge tone={RESULT_TONE[app.result]}>{app.result}</DotBadge>
            </dd>
            <dt className="text-[#535862]">Remarks</dt>
            <dd className="m-0 text-[#181d27]">{app.remarks || "-"}</dd>
            <dt className="text-[#535862]">Saved by</dt>
            <dd className="m-0 text-[#181d27]">{app.savedBy}</dd>
            <dt className="text-[#535862]">Date</dt>
            <dd className="m-0 text-[#181d27]">{app.savedOn && formatDate(app.savedOn)}</dd>
          </dl>

          {app.result === "Passed" ? (
            <Note tone="success" title="Waiting for the security deposit">
              The client sees the deposit step in their portal.
            </Note>
          ) : (
            <Note tone="error" title="Application deactivated">
              {app.endorsementSent
                ? "The unit is back in maintenance. The endorsement form was sent; the refund goes to the Agent, then Finance."
                : "The unit is back in maintenance. Refund: endorsement form, then Agent, then Finance."}
            </Note>
          )}
        </>
      )}
    </SideDrawer>
  );
}
