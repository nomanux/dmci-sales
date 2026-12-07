import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import {
  LESSEE,
  formatDate,
  formatDateTime,
  formatPhp,
  maskEmail,
  maskMobile,
  sameName,
  signContract,
  type Contract,
} from "./portalData";
import { Alert, primaryButton, secondaryButton } from "./ui";

/**
 * Signing a Released lease contract, in three steps:
 * 1. Read: summary, the full contract (scroll to the end), agree tick, typed full name.
 * 2. Verify: one-time code sent to the lessee's mobile and email.
 * 3. Done: signed confirmation with date and time.
 * Each signature keeps name, date and time, and where the code went, as the audit record.
 * Prototype: the code is always 123456 until the OTP API is wired in.
 */

const SAMPLE_OTP = "123456";
const RESEND_SECONDS = 30;
const MAX_TRIES = 3;

type Stage = "read" | "verify" | "done";

const CLAUSES: [string, string][] = [
  ["1. Leased premises", "The Lessor leases to the Lessee the unit named in this contract, including its parking slot, for residential use only."],
  ["2. Term", "The lease runs for the term stated in the summary, starting on the lease start date. Renewal needs a new written agreement."],
  ["3. Rent", "The Lessee pays the monthly rent on or before the first day of each month through post-dated checks or an approved auto-debit arrangement."],
  ["4. Advance rental", "The reservation paid applies to the first month's rent."],
  ["5. Security deposit", "The Lessee pays a security deposit of two months' rent before turnover. DMCI returns it, less unpaid bills and damage, within 60 days after the lease ends."],
  ["6. Utilities and dues", "The Lessee pays electricity, water, internet and other utility bills for the unit during the lease."],
  ["7. Use and house rules", "The Lessee follows the building house rules and does not sublease, assign or change the unit without written consent."],
  ["8. Repairs", "The Lessee keeps the unit in good condition. DMCI handles structural repairs not caused by the Lessee."],
  ["9. Pre-termination", "Ending the lease early follows the pre-termination terms and charges set by DMCI."],
  ["10. Rent-to-own option", "For Rent-to-Own units, the Lessee may apply to buy the unit under the conversion terms in force at the time."],
];

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs font-medium leading-[18px] text-[#717680]">{label}</dt>
      <dd className="m-0 text-sm font-semibold leading-5 text-[#181d27]">{children}</dd>
    </div>
  );
}

const input =
  "h-10 w-full rounded-lg border border-solid border-[#d5d7da] bg-white px-3 text-base leading-6 text-[#181d27] shadow-[0_1px_2px_rgba(10,13,18,0.05)] outline-none focus:border-[#10398e] focus:ring-4 focus:ring-[#e8effe]";

export default function SignContractDialog({
  tisNo,
  contract,
  onClose,
}: {
  tisNo: string;
  contract: Contract;
  onClose: () => void;
}) {
  const id = useId();
  const [stage, setStage] = useState<Stage>("read");
  const [readToEnd, setReadToEnd] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [name, setName] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [tries, setTries] = useState(0);
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);
  const [signedAt, setSignedAt] = useState("");
  const scroller = useRef<HTMLDivElement>(null);

  const nameOk = sameName(name, LESSEE.name);
  const canContinue = readToEnd && agreed && nameOk;
  const locked = tries >= MAX_TRIES;
  const sentTo = `${maskMobile(LESSEE.mobile)} and ${maskEmail(LESSEE.email)}`;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Resend countdown on the verify step.
  useEffect(() => {
    if (stage !== "verify" || resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [stage, resendIn]);

  // A short contract fits without scrolling: count it as read.
  useEffect(() => {
    const el = scroller.current;
    if (el && el.scrollHeight <= el.clientHeight + 8) setReadToEnd(true);
  }, []);

  const onScroll = () => {
    const el = scroller.current;
    if (el && el.scrollTop + el.clientHeight >= el.scrollHeight - 8) setReadToEnd(true);
  };

  const verify = () => {
    if (locked) return;
    if (code === SAMPLE_OTP) {
      const at = new Date().toISOString();
      signContract(tisNo, { name: name.trim().replace(/\s+/g, " "), signedAt: at, otpSentTo: sentTo });
      setSignedAt(at);
      setStage("done");
      return;
    }
    const left = MAX_TRIES - tries - 1;
    setTries((t) => t + 1);
    setCode("");
    setCodeError(left > 0 ? `Wrong code. ${left} ${left === 1 ? "try" : "tries"} left.` : "Too many wrong codes. Send a new code to try again.");
  };

  const resend = () => {
    setTries(0);
    setCode("");
    setCodeError("");
    setResendIn(RESEND_SECONDS);
  };

  const title = stage === "done" ? "Contract signed" : stage === "verify" ? "Confirm it's you" : `Sign lease contract ${contract.contractNo}`;
  const progress = stage === "read" ? "Step 1 of 2: Read and agree" : stage === "verify" ? "Step 2 of 2: Verify" : null;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a0d12]/50 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 6 }}
        transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.8 }}
        className="flex max-h-[calc(100vh-32px)] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-white shadow-[0_20px_24px_-4px_rgba(10,13,18,0.08),0_8px_8px_-4px_rgba(10,13,18,0.03)]"
      >
        <div className="flex flex-col gap-0.5 border-0 border-b border-solid border-[#e9eaeb] px-5 py-4">
          {progress && <p className="m-0 text-xs font-semibold leading-[18px] text-[#10398e]">{progress}</p>}
          <h2 id={`${id}-title`} className="m-0 text-lg font-semibold leading-7 text-[#181d27]">
            {title}
          </h2>
        </div>

        {stage === "read" && (
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
            <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-3 rounded-[10px] border border-solid border-[#e9eaeb] bg-[#fafafa] p-4 sm:grid-cols-3">
              <Row label="Unit">{contract.unit}</Row>
              <Row label="Lease term">{contract.termMonths} months</Row>
              <Row label="Lease start">{formatDate(contract.leaseStart)}</Row>
              <Row label="Monthly rent">{formatPhp(contract.monthlyRent)}</Row>
              <Row label="Security deposit">{formatPhp(contract.securityDeposit)}</Row>
              <Row label="Advance rental">{formatPhp(contract.advanceRental)} (paid)</Row>
            </dl>

            <div className="flex flex-col gap-1.5">
              <p className="m-0 text-sm font-medium leading-5 text-[#414651]">Read the full contract</p>
              <div
                ref={scroller}
                onScroll={onScroll}
                tabIndex={0}
                aria-label="Lease contract text"
                className="h-56 overflow-y-auto rounded-lg border border-solid border-[#d5d7da] p-4 text-sm leading-5 text-[#414651]"
              >
                <p className="m-0 mb-3 text-center font-semibold uppercase text-[#181d27]">Contract of Lease</p>
                <p className="m-0 mb-3 text-xs text-[#717680]">Sample text. The final contract comes from D365.</p>
                {CLAUSES.map(([h, body]) => (
                  <div key={h} className="mb-3">
                    <p className="m-0 font-semibold text-[#181d27]">{h}</p>
                    <p className="m-0">{body}</p>
                  </div>
                ))}
                <p className="m-0 font-semibold text-[#181d27]">End of contract</p>
              </div>
              <p className={`m-0 text-sm leading-5 ${readToEnd ? "text-[#079455]" : "text-[#535862]"}`} aria-live="polite">
                {readToEnd ? "You read the whole contract." : "Scroll to the end of the contract to continue."}
              </p>
            </div>

            <label className={`flex items-start gap-2 text-sm leading-5 ${readToEnd ? "cursor-pointer text-[#414651]" : "text-[#a4a7ae]"}`}>
              <input
                type="checkbox"
                className="mt-0.5 size-4 shrink-0 accent-[#10398e]"
                disabled={!readToEnd}
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              I have read the lease contract and I agree to its terms.
            </label>

            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-name`} className="text-sm font-medium leading-5 text-[#414651]">
                Type your full name to sign
              </label>
              <input
                id={`${id}-name`}
                className={`${input} font-medium`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => setNameTouched(true)}
                placeholder={LESSEE.name}
                autoComplete="off"
                aria-invalid={nameTouched && !nameOk}
                aria-describedby={`${id}-name-hint`}
              />
              <p
                id={`${id}-name-hint`}
                className={`m-0 text-sm leading-5 ${nameTouched && name && !nameOk ? "text-[#d92d20]" : "text-[#535862]"}`}
              >
                {nameTouched && name && !nameOk
                  ? "The name must match the name in your Tenant Information Sheet."
                  : "Use the name in your Tenant Information Sheet."}
              </p>
            </div>
          </div>
        )}

        {stage === "verify" && (
          <div className="flex flex-col gap-4 px-5 py-4">
            <p className="m-0 text-sm leading-5 text-[#414651]">
              We sent a 6-digit code to <strong>{sentTo}</strong>. Enter it to sign the contract.
            </p>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-otp`} className="text-sm font-medium leading-5 text-[#414651]">
                One-time code
              </label>
              <input
                id={`${id}-otp`}
                className={`${input} max-w-[200px] text-center font-semibold tracking-[0.4em]`}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                  if (!locked) setCodeError("");
                }}
                onKeyDown={(e) => e.key === "Enter" && code.length === 6 && verify()}
                inputMode="numeric"
                autoComplete="one-time-code"
                disabled={locked}
                autoFocus
                aria-invalid={!!codeError}
                aria-describedby={`${id}-otp-hint`}
              />
              <p id={`${id}-otp-hint`} className={`m-0 text-sm leading-5 ${codeError ? "text-[#d92d20]" : "text-[#535862]"}`} aria-live="polite">
                {codeError || "Prototype: use 123456."}
              </p>
            </div>
            <p className="m-0 text-sm leading-5 text-[#535862]">
              No code?{" "}
              {resendIn > 0 ? (
                <span>Send again in {resendIn}s</span>
              ) : (
                <button type="button" onClick={resend} className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-[#10398e] underline">
                  Send a new code
                </button>
              )}
            </p>
          </div>
        )}

        {stage === "done" && (
          <div className="flex flex-col gap-4 px-5 py-4">
            <Alert tone="brand" title={`You signed ${contract.contractNo}`}>
              Signed by {name.trim()} on {formatDateTime(signedAt)}. We emailed a signed copy to {maskEmail(LESSEE.email)}.
            </Alert>
            <p className="m-0 text-sm leading-5 text-[#414651]">
              Next, pay your security deposit and utility deposit, then hand in your original copies.
            </p>
          </div>
        )}

        <div className="flex justify-end gap-3 border-0 border-t border-solid border-[#e9eaeb] px-5 py-4">
          {stage === "read" && (
            <>
              <button type="button" className={secondaryButton} onClick={onClose}>
                Cancel
              </button>
              <button type="button" className={primaryButton} disabled={!canContinue} onClick={() => setStage("verify")}>
                Continue
              </button>
            </>
          )}
          {stage === "verify" && (
            <>
              <button type="button" className={secondaryButton} onClick={() => setStage("read")}>
                Back
              </button>
              <button type="button" className={primaryButton} disabled={code.length !== 6 || locked} onClick={verify}>
                Sign contract
              </button>
            </>
          )}
          {stage === "done" && (
            <button type="button" className={primaryButton} onClick={onClose} autoFocus>
              Done
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
