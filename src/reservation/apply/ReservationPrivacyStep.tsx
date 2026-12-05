import { useEffect, useId, useState } from "react";
import Checkbox from "../../Checkbox";
import clockIcon from "../assets/icons/clock-14.svg";

/**
 * Reservation form "Data Privacy Policy" step (the older design): reservation
 * guidelines, client acknowledgement, Conforme and Processor/Approver
 * signature cards, the cash/check note, and the privacy agreement checkbox.
 */

const GUIDELINES = [
  "The Reservation Agreement applies to the specified property and duration only as reserved by the prospect client / lessee (CLIENT for brevity). Failure of the Lessee",
  "This Reservation Agreement should be accompanied with an accomplished Tenant Information Sheet.",
  "It is understood and agreed that I/we cannot assign or transfer the reservation to a third party unless consented to or duly agreed upon, in writing, by the LESSOR",
  "The reservation and this agreement shall not valid and binding unless approved by the LESSOR (DMCI PDI) and that corresponding reservation fee has been settled. Unless approved, this agreement shall not be considered as a consummated closed lease. I/We hereby agree and acknowledge that the LESSOR (DMCI PDI) has the right to disapprove, cancel and rescind this agreement for whatsoever cause or reasons at any time before the execution of Lease Contract / Lease Contract with Option to Purchase by giving written notice of its intention to do so. If the disapproval, cancellation or rescission is due to the fault, delay or negligence of the CLIENT, the LESSOR shall not be obligated to refund all payments made to it by the CLIENT. In the absence of such client's fault, delay or negligence, the LESSOR (DMCI PDI) may refund the reservation fee, without interest or damages.",
  "I/We hereby further understand that any representation/s or warranty/ies made to me/us by the agent who handled this lease transaction that is/are not embodied herein shall not be binding on the lessor unless (i) such representation/s or warranty/ies are in writing and confirmed by the representative/s of the lessor and (ii) such representation/s or warranty/ies are in accordance with policies, pronouncements and guidelines of the LESSOR (DMCI PDI).",
  "This agreement shall not be considered as changed, modified, altered, or in any way amended by acts of tolerance of the LESSOR (DMCI PDI) unless such changes, modifications or amendments are made in writing and duly signed by the authorized officers.",
  "Acknowledgement Receipt of this form is attached below.",
  "Client shall provide necessary documents needed for reservation.",
];

type Signer = { name: string; role: string; label: string; signedOn?: string };

const CONFORME: Signer[] = [
  { name: "Mr. Juan Dela Cruz Sr.", role: "Client/lessee", label: "Primary Lessee", signedOn: "Jul 15, 2026 · 10:42 AM" },
  { name: "Mrs. Maria Dela Cruz", role: "Client/lessee", label: "Spouse/Co-Lessee: (If applicable)" },
];

const APPROVERS: Signer[] = [
  { name: "Ms. Ana Reyes", role: "Primary agent / Immediate superior or manager", label: "Noted / Witnessed by:", signedOn: "Jul 15, 2026 · 10:42 AM" },
  { name: "Mr. Carlo Santos", role: "DMCI PDI representative/admin", label: "Processed by:" },
];

export default function ReservationPrivacyStep({ onReadyChange }: { onReadyChange?: (ready: boolean) => void }) {
  const [agreed, setAgreed] = useState(false);
  const id = useId();
  useEffect(() => onReadyChange?.(agreed), [agreed, onReadyChange]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-6 rounded-xl bg-[#f9fafb] px-4 py-6 md:px-[26px]">
        <section className="flex flex-col gap-4 text-sm leading-5 text-[#374151] md:text-base md:leading-[26px]">
          <h2 className="m-0 text-base font-semibold leading-6 text-[#111827]">Reservation Guidelines:</h2>
          <ol className="m-0 flex list-decimal flex-col pl-6">
            {GUIDELINES.map((g) => (
              <li key={g.slice(0, 32)} className="pl-1">
                {g}
              </li>
            ))}
          </ol>
          <p className="m-0 text-[#111827]">
            CLIENT ACKNOWLEDGEMENT: By accomplishing this Reservation Agreement, I agree to the Privacy Policy and I am giving the DMCI
            Project Developers, Incorporated (DMCI Homes) and through Sales and Leasing Offices, my consent to use my personal information
            to: facilitate my transactions and related activities regarding the product and/or services and all matters arising out of the
            said transaction.
          </p>
        </section>

        <SignerGroup title="Conforme" signers={CONFORME} />
        <hr className="m-0 border-0 border-t border-solid border-[#e5e7eb]" />
        <SignerGroup title="PROCESSOR/APPROVER:" signers={APPROVERS} />
      </div>

      <p className="m-0 rounded-xl bg-[#e3ebfd] px-4 py-4 text-sm leading-6 text-[#07389d] md:px-6 md:text-base md:leading-[30px]">
        <strong className="font-bold">Note:</strong> Check/s are not considered payment until proceeds thereof have been actually received by
        DMCI PDI (DMCI Homes). Cash reservations can be accepted either in Head Office, Sales Office Cashier. Except for reservation fees,
        sellers are not allowed to accept cash. PHOTOCOPY of the duly accomplished Reservation Agreement can be provided to the client.
      </p>

      <label htmlFor={id} className="flex cursor-pointer items-start gap-2 text-sm leading-5 text-[#111827]">
        <Checkbox id={id} checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5" />
        I agree to the DMCI Homes Privacy Policy as guided by RA10173 or the Data Privacy Act of 2012.
      </label>
    </div>
  );
}

function SignerGroup({ title, signers }: { title: string; signers: Signer[] }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="m-0 text-lg font-semibold leading-7 text-[#111827]">{title}</h2>
      <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2 md:gap-6">
        {signers.map((s) => (
          <li key={s.label} className="flex flex-col rounded-xl border border-solid border-[#f3f4f6] bg-white px-6 pb-6 pt-8">
            <div className="flex flex-col items-center gap-2 border-0 border-b border-solid border-[#e5e7eb] pb-3 text-center">
              <span className="text-lg font-semibold leading-7 text-[#374151]">{s.name}</span>
              <span className="text-xs leading-[18px] text-[#6b7280]">{s.role}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 text-xs leading-[18px]">
              <span className="font-semibold text-[#07389d]">{s.label}</span>
              {s.signedOn ? (
                <span className="flex items-center gap-1.5 italic text-[#9ca3af]">
                  <img src={clockIcon} alt="" width={14} height={14} className="block size-3.5" />
                  Signed on {s.signedOn}
                </span>
              ) : (
                <span className="italic text-[#9ca3af]">Not Signed</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
