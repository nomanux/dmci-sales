import { useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import { PreviewDialog } from "../admin/DocumentsTab";
import {
  formatDate,
  formatPhp,
  signContract,
  type BillStatus,
  type ContractStatus,
  type PortalApplication,
} from "./portalData";
import { Alert, BrandCard, StatusPill, primaryButton, secondaryButton, type PillTone } from "./ui";

/**
 * Lease contract tab: the contract summary with view / sign, and the SOA.
 * Figma: DMCI-SID-Portal, "Lessee flow v2_Application detail_Lease contract" 164057:182961.
 */

const CONTRACT_TONE: Record<ContractStatus, PillTone> = { Draft: "gray", Released: "info", Signed: "success" };
const BILL_TONE: Record<BillStatus, PillTone> = { Upcoming: "info", Due: "warning", Paid: "success" };

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-1.5">
      <dt className="text-sm font-semibold leading-5 text-[#717680]">{label}</dt>
      <dd className="m-0 text-base leading-6 text-[#181d27]">{children}</dd>
    </div>
  );
}

const th = "px-2 py-3 text-left text-xs font-semibold uppercase leading-[18px] text-[#535862] first:pl-5 last:pr-5";
const td = "border-0 border-t border-solid border-[#e9eaeb] px-2 py-3.5 text-sm leading-5 first:pl-5 last:pr-5";

export default function ContractTab({ app }: { app: PortalApplication }) {
  const [viewing, setViewing] = useState(false);
  const { contract } = app;

  if (!contract) {
    return (
      <div className="p-6">
        <Alert tone="brand" title="No lease contract yet">
          Your lease contract and Statement of Account appear here after credit approval.
        </Alert>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="flex flex-col gap-4 rounded-[10px] border border-solid border-[#e9eaeb] bg-[#fafafa] p-4 sm:flex-row">
        <dl className="m-0 grid min-w-0 flex-1 grid-cols-2 gap-x-5 gap-y-4">
          <Field label="Contract no.">{contract.contractNo}</Field>
          <Field label="Unit">{contract.unit}</Field>
          <Field label="Advance rental">{formatPhp(contract.advanceRental)} (reservation paid)</Field>
          <Field label="Status">
            <StatusPill tone={CONTRACT_TONE[contract.status]}>{contract.status}</StatusPill>
          </Field>
        </dl>
        <div className="flex shrink-0 flex-col gap-3 sm:w-[152px]">
          <button type="button" onClick={() => setViewing(true)} className={`${secondaryButton} w-full`}>
            View contract
          </button>
          <button
            type="button"
            disabled={contract.status === "Signed"}
            onClick={() => signContract(app.tisNo)}
            className={`${primaryButton} w-full`}
          >
            {contract.status === "Signed" ? "Signed" : "Sign contract"}
          </button>
        </div>
      </div>

      <BrandCard title="Statement of Account (SOA)">
        {contract.status === "Draft" && (
          <div className="px-5 pt-4">
            <Alert tone="brand" compact>
              Your SOA is ready while the contract is still a draft. You can check your bills before release.
            </Alert>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] table-fixed border-collapse">
            <colgroup>
              <col style={{ width: 109 + 28 }} />
              <col style={{ width: 136 + 16 }} />
              <col style={{ width: 99 + 16 }} />
              <col />
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className={th}>Bill no.</th>
                <th scope="col" className={th}>Due date</th>
                <th scope="col" className={`${th} text-right`}>Amount</th>
                <th scope="col" className={th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {app.bills.map((b) => (
                <tr key={b.billNo}>
                  <td className={`${td} font-semibold text-[#414651]`}>{b.billNo}</td>
                  <td className={`${td} text-[#181d27]`}>{formatDate(b.due)}</td>
                  <td className={`${td} whitespace-nowrap text-right text-[#181d27]`}>{formatPhp(b.amount)}</td>
                  <td className={td}>
                    <StatusPill tone={BILL_TONE[b.status]}>{b.status}</StatusPill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </BrandCard>

      <AnimatePresence>
        {viewing && (
          <PreviewDialog
            title={`${contract.contractNo} lease contract`}
            meta={<StatusPill tone={CONTRACT_TONE[contract.status]}>{contract.status}</StatusPill>}
            onClose={() => setViewing(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
