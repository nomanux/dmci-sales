import { useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import Button from "@/Button";
import Badge from "./Badge";
import SideDrawer from "./SideDrawer";
import { PreviewDialog } from "./DocumentsTab";
import { formatDate } from "./dates";
import {
  CONTRACT_STATUS_TONE,
  LEASE_TRACK_LABEL,
  LEASE_TRACK_TONE,
  formatPhp,
  type ContractStatus,
  type LeaseContract,
} from "./leaseData";
import alertCircleBrand from "../assets/icons/alert-circle-brand.svg";
import checkCircle from "../assets/icons/check-circle-success.svg";
import pdfPage from "../assets/icons/pdf-page.svg";
import stepDotActive from "../assets/icons/step-dot-active.svg";
import stepComplete from "../assets/icons/step-complete.svg";

/**
 * Lease contract drawer: details, the D365 contract document and the
 * contract stage. Draft contracts can be released to the client portal.
 * Figma: DMCI-SID-Portal, Lease Contracts drawer 163988:138169.
 */

const STAGES = [
  { title: "Draft", detail: "Created in D365 with billing" },
  { title: "Released", detail: "Sent to the client portal" },
  { title: "Signed", detail: "Signed by the client" },
  { title: "Docs-in", detail: "Original copies collected" },
  { title: "Turnover", detail: "Move-in date set by PCG" },
];

const STAGE_INDEX: Record<ContractStatus, number> = { Draft: 0, Released: 1, Signed: 2 };

/** Figma "File type icon / PDF / Solid": red page with a PDF label. */
function PdfFileIcon() {
  return (
    <span aria-hidden className="relative block size-10 shrink-0">
      <img src={pdfPage} alt="" width={32} height={40} className="absolute inset-y-0 left-1 block h-10 w-8" />
      <span className="absolute inset-x-1 top-[57.5%] text-center text-[9px] font-bold leading-none text-white">PDF</span>
    </span>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-0.5">
      <dt className="text-xs leading-[18px] text-[#535862]">{label}</dt>
      <dd className="m-0 text-sm font-medium leading-5 text-[#181d27]">{children}</dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="m-0 text-sm font-semibold leading-5 text-[#181d27]">{title}</h3>
      {children}
    </section>
  );
}

function Note({ tone, title, children }: { tone: "brand" | "success"; title: string; children: ReactNode }) {
  const brand = tone === "brand";
  return (
    <div
      className={`flex items-start gap-3 rounded-[10px] px-4 py-3.5 text-sm leading-5 ${
        brand ? "bg-[#e8effe] text-[#10398e]" : "bg-[#dcfae6] text-[#079455]"
      }`}
    >
      <img src={brand ? alertCircleBrand : checkCircle} alt="" width={18} height={18} className="mt-px block size-[18px] shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="m-0 font-semibold">{title}</p>
        <p className="m-0">{children}</p>
      </div>
    </div>
  );
}

function StageList({ current }: { current: number }) {
  return (
    <ol className="m-0 flex list-none flex-col px-1.5 py-0">
      {STAGES.map((s, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        const last = i === STAGES.length - 1;
        return (
          <li key={s.title} aria-current={state === "current" ? "step" : undefined} className="flex gap-3.5">
            <div className="flex w-6 shrink-0 flex-col items-center gap-1">
              {state === "done" ? (
                <img src={stepComplete} alt="" width={24} height={24} className="block size-6" />
              ) : state === "current" ? (
                <span className="relative block size-6">
                  <img src={stepDotActive} alt="" width={32} height={32} className="absolute -inset-1 block size-8 max-w-none" />
                </span>
              ) : (
                <span className="block size-6 rounded-full border-2 border-solid border-[#d5d7da] bg-white" />
              )}
              {!last && <span aria-hidden className="w-0.5 flex-1 bg-[#e9eaeb]" />}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 pb-4 pt-px">
              <span
                className={`text-sm leading-5 ${
                  state === "current" ? "font-semibold text-[#10398e]" : state === "done" ? "font-medium text-[#181d27]" : "font-medium text-[#535862]"
                }`}
              >
                {s.title}
              </span>
              <span className="text-xs leading-[18px] text-[#535862]">{s.detail}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default function LeaseContractDrawer({
  contract,
  onClose,
  onRelease,
  onRemind,
}: {
  contract: LeaseContract;
  onClose: () => void;
  onRelease: () => void;
  onRemind: () => void;
}) {
  const [viewing, setViewing] = useState(false);
  const { status } = contract;
  const fileName = `${contract.contractNo}-${status === "Signed" ? "signed" : "draft"}.pdf`;
  const fileMeta =
    status === "Signed" && contract.signedOn
      ? `Signed by the client · ${formatDate(contract.signedOn)}`
      : `Draft from D365 · ${formatDate(contract.draftedOn)}`;

  const footer = (
    <>
      <Button variant="secondary" size="sm" className="h-9 flex-1" onClick={onClose}>
        Close
      </Button>
      {status === "Draft" && (
        <Button variant="primary" size="sm" className="h-9 flex-1" onClick={onRelease}>
          Release contract
        </Button>
      )}
      {status === "Released" && (
        <Button variant="primary" size="sm" className="h-9 flex-1" disabled={contract.reminded} onClick={onRemind}>
          {contract.reminded ? "Reminder sent" : "Remind client to sign"}
        </Button>
      )}
    </>
  );

  return (
    <>
      <SideDrawer
        variant="panel"
        title={contract.contractNo}
        badge={<Badge tone={CONTRACT_STATUS_TONE[status]}>{status}</Badge>}
        subtitle={`Lease contract · ${contract.client} · ${contract.unit}`}
        closeLabel="Close lease contract"
        onClose={() => !viewing && onClose()}
        footer={footer}
      >
        {status === "Draft" && (
          <Note tone="brand" title="Ready for release">
            Billing is generated and the client already sees the SOA. Check the draft, then release it so the client can sign.
          </Note>
        )}
        {status === "Released" && (
          <Note tone="brand" title="Waiting for the client's signature">
            The contract is in the client portal{contract.releasedOn ? ` since ${formatDate(contract.releasedOn)}` : ""}. It moves to
            Signed once the client signs.
          </Note>
        )}
        {status === "Signed" && (
          <Note tone="success" title="Signed by the client">
            Collect the original copies for Docs-in. PCG then sets the turnover date.
          </Note>
        )}

        <Section title="Contract details">
          <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-3.5 rounded-[10px] border border-solid border-[#e9eaeb] bg-[#fafafa] px-4 py-3.5">
            <Field label="Client">{contract.client}</Field>
            <Field label="Type">
              <Badge tone={LEASE_TRACK_TONE[contract.track]}>{LEASE_TRACK_LABEL[contract.track]}</Badge>
            </Field>
            <Field label="Unit">{contract.unit}</Field>
            <Field label="Application">{contract.tisNo}</Field>
            <Field label="Advance rental">{formatPhp(contract.advanceRental)} (reservation paid)</Field>
            <Field label="Billing">Generated in D365</Field>
          </dl>
        </Section>

        <Section title="Contract document">
          <div className="flex items-center gap-3 rounded-[10px] border border-solid border-[#e9eaeb] px-3.5 py-3">
            <PdfFileIcon />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-sm font-medium leading-5 text-[#181d27]">{fileName}</span>
              <span className="truncate text-xs leading-[18px] text-[#535862]">{fileMeta}</span>
            </div>
            <Button variant="secondary" size="sm" className="h-9 shadow-[0_1px_2px_rgba(10,13,18,0.05)]" onClick={() => setViewing(true)}>
              View
            </Button>
          </div>
        </Section>

        <Section title="Contract stage">
          <StageList current={STAGE_INDEX[status]} />
        </Section>
      </SideDrawer>

      <AnimatePresence>
        {viewing && (
          <PreviewDialog
            title={fileName}
            meta={
              <>
                {fileMeta}
                <Badge tone={CONTRACT_STATUS_TONE[status]}>{status}</Badge>
              </>
            }
            onClose={() => setViewing(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
