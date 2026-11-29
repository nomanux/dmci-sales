import { useState, type ReactNode } from "react";
import { navigate } from "../router";
import { loadInvite } from "../invite";
import ApplyLayout from "./ApplyLayout";
import { sendMail, todayIso } from "./tisData";
import mayaLogo from "../assets/maya-business-logo.png";
import paynamicsLogo from "../assets/paynamics-logo.png";
import checkWhite from "../assets/icons/check-white-small.svg";
import lockIcon from "../assets/icons/square-lock-01.svg";

/**
 * /mydmci/payment/:code: reservation fee payment after the RA form.
 * Figma: DMCI-SID-Portal, "Choose Payment Type" 163863:108309 and
 * "Choose Payment Type_Online Payment_Select Payment Gateway" 163849:104767.
 *
 * UI only, no validation: Proceed with Payment always continues, "sends"
 * the set-up-account email and opens the payment successful screen.
 */

type PayType = "online" | "manual";
type Gateway = "maya" | "paynamics";

const RESERVATION_FEE = 28000;
const CONVENIENCE_FEE = 210;
const TOTAL = RESERVATION_FEE + CONVENIENCE_FEE;
const php = (n: number) => `PHP${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const GATEWAY_LABEL: Record<Gateway, string> = { maya: "PAYMAYA", paynamics: "PAYNAMICS" };

function Radio({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full ${
        checked ? "bg-[#10398e]" : "border border-solid border-[#d1d5db] bg-white"
      }`}
    >
      {checked && <span className="size-1.5 rounded-full bg-white" />}
    </span>
  );
}

function Row({ label, children, right = true }: { label: string; children: ReactNode; right?: boolean }) {
  return (
    <div className="flex items-start gap-2 text-sm leading-5">
      <span className="w-[160px] shrink-0 font-semibold text-[#6b7280]">{label}</span>
      <span aria-hidden className="font-semibold text-[#6b7280]">
        :
      </span>
      <span className={`min-w-0 flex-1 text-[#111827] ${right ? "text-right" : ""}`}>{children}</span>
    </div>
  );
}

function Card({ title, sub, children, tone = "white" }: { title: string; sub?: string; children: ReactNode; tone?: "white" | "gray" }) {
  return (
    <section
      className={`flex flex-col gap-4 rounded-xl p-4 ${
        tone === "gray" ? "bg-[#f3f4f6]" : "border border-solid border-[#e5e7eb] bg-white"
      }`}
    >
      <div className="flex flex-col gap-1">
        <h2 className="m-0 text-lg font-semibold leading-7 text-[#111827]">{title}</h2>
        {sub && <p className="m-0 text-sm leading-5 text-[#535862]">{sub}</p>}
      </div>
      {children}
    </section>
  );
}

export default function PaymentPage({ code }: { code: string }) {
  const invite = loadInvite(code);
  const [type, setType] = useState<PayType | null>(null);
  const [gateway, setGateway] = useState<Gateway>("maya");
  const [agreed, setAgreed] = useState(false);

  function proceed() {
    sendMail({ kind: "account-setup", code, sentOn: todayIso() });
    navigate(`payment/${code}/success`);
  }

  const typeOption = (key: PayType, title: string, sub: string, extra?: ReactNode) => {
    const selected = type === key;
    return (
      <div className={`rounded-xl border border-solid ${selected ? "border-[#1448b3] bg-[#e8effe]" : "border-[#e5e7eb] bg-white"}`}>
        <button
          type="button"
          role="radio"
          aria-checked={selected}
          onClick={() => setType(key)}
          className="flex w-full cursor-pointer items-start gap-3 rounded-xl border-0 bg-transparent p-4 text-left font-sans"
        >
          <Radio checked={selected} />
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-medium leading-5 text-[#111827]">{title}</span>
            <span className="text-sm leading-5 text-[#535862]">{sub}</span>
          </span>
        </button>
        {selected && extra && <div className="px-4 pb-4">{extra}</div>}
      </div>
    );
  };

  const gatewayPanel = (
    <div className="flex flex-col gap-6 rounded-lg border border-solid border-[#e5e7eb] bg-white p-6">
      <h3 className="m-0 text-base font-semibold leading-6 text-[#111827]">Select Payment Gateway</h3>
      <div className="flex flex-col gap-4">
        <div role="radiogroup" aria-label="Payment gateway" className="flex gap-5">
          {(
            [
              ["maya", mayaLogo, "Maya Business", 145, 22],
              ["paynamics", paynamicsLogo, "Paynamics", 127, 40],
            ] as const
          ).map(([key, src, label, w, h]) => {
            const selected = gateway === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={label}
                onClick={() => setGateway(key)}
                className={`relative flex h-[76px] flex-1 cursor-pointer items-center justify-center rounded-xl border border-solid px-4 ${
                  selected ? "border-[#1448b3] bg-[#e8effe]" : "border-[#e9eaeb] bg-white"
                }`}
              >
                <img src={src} alt="" width={w} height={h} className="block max-w-full object-contain" style={{ width: w, height: h }} />
                {selected && (
                  <span className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-[#10398e]">
                    <img src={checkWhite} alt="" width={12} height={10} className="block h-2.5 w-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="flex flex-col gap-1.5 rounded-lg bg-[#f9fafb] px-5 py-3">
          <Row label="Note">To be paid in PHP</Row>
          <Row label="Method">Debit Card</Row>
          <Row label="Gateway">{GATEWAY_LABEL[gateway]}</Row>
          <Row label="Convenience Fee">{CONVENIENCE_FEE.toFixed(1)}</Row>
        </div>
      </div>
    </div>
  );

  return (
    <ApplyLayout>
      <section className="flex flex-col gap-6 rounded-[20px] bg-white p-5">
        <div className="flex flex-col items-center gap-3 text-center">
          <h1 className="m-0 text-2xl font-bold leading-8 text-[#07389d]">Reservation Payment</h1>
          <p className="m-0 text-base leading-6 text-[#374151]">Review your details and complete your reservation payment.</p>
        </div>

        <div className="flex flex-col items-start gap-6 lg:flex-row">
          {/* Left: payment type, privacy, total */}
          <div className="flex w-full flex-1 flex-col gap-4">
            <Card title="Choose Payment Type" sub="Choose how you'd like to pay">
              <div role="radiogroup" aria-label="Payment type" className="flex flex-col gap-3">
                {typeOption("online", "Online Payment", "Debit, credit, PayMongo, GCash, BPI, BDO, UnionBank", gatewayPanel)}
                {typeOption("manual", "Manual Payment", "Upload the deposit slip or receipt")}
              </div>
            </Card>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-solid border-[#e5e7eb] bg-white p-4 text-sm leading-5 text-[#374151]">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="peer sr-only" />
              <span
                aria-hidden
                className={`flex size-4 shrink-0 items-center justify-center rounded peer-focus-visible:ring-4 peer-focus-visible:ring-[#10398e]/20 ${
                  agreed ? "bg-[#10398e]" : "border border-solid border-[#d1d5db] bg-white"
                }`}
              >
                {agreed && <img src={checkWhite} alt="" width={12} height={10} className="block h-2 w-2.5" />}
              </span>
              <span>
                I’ve read and agree to the <span className="text-[#1448b3] underline">Privacy Policy</span>.
              </span>
            </label>

            <div className="flex flex-col items-center gap-4 rounded-xl border border-solid border-[#c7d7fe] bg-[#eef4ff] px-4 py-6 text-center">
              <span className="text-xs uppercase leading-[18px] tracking-wide text-[#535862]">Total amount due</span>
              <span className="text-2xl font-bold leading-8 text-[#1448b3]">{php(TOTAL)}</span>
              <span className="text-xs italic leading-[18px] text-[#1448b3]">(Twenty-eight thousand two hundred ten pesos)</span>
              <button
                type="button"
                onClick={proceed}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-[#06318a] px-4 text-sm font-semibold leading-5 text-white shadow-[0_1px_2px_rgba(10,13,18,0.05),inset_0_0_0_1px_rgba(10,13,18,0.18),inset_0_-2px_0_rgba(10,13,18,0.05)] hover:bg-[#052465]"
              >
                Proceed with Payment
                <span aria-hidden>›</span>
              </button>
              {type === "online" && (
                <span className="flex items-center gap-1.5 text-xs leading-[18px] text-[#535862]">
                  <img src={lockIcon} alt="" width={14} height={14} className="block size-3.5" />
                  You’ll be redirected to the secure {GATEWAY_LABEL[gateway]} checkout.
                </span>
              )}
            </div>
          </div>

          {/* Right: property, summary, next */}
          <div className="flex w-full flex-1 flex-col gap-4">
            <Card title="Property Information" tone="gray">
              <div className="flex items-center justify-between rounded-lg bg-white px-3 py-3">
                <span className="text-base leading-6 text-[#374151]">Holding ID</span>
                <span className="text-base font-bold leading-6 text-[#111827]">HLD0327518</span>
              </div>
              <div className="flex flex-col gap-2">
                <Row label="Customer Acc. No.">B000208311</Row>
                <Row label="Customer Name">John Doe</Row>
                <Row label="Property">{invite.project}</Row>
                <Row label="Property Unit">{invite.unit}</Row>
                <Row label="Description">Reservation fee for {invite.unit}</Row>
              </div>
            </Card>

            <Card title="Payment Summary" tone="gray">
              <div className="flex flex-col gap-3 text-sm leading-5 text-[#535862]">
                <div className="flex justify-between">
                  <span>Reservation Fee</span>
                  <span className="text-[#111827]">{php(RESERVATION_FEE)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Convenience Fee</span>
                  <span className="text-[#111827]">{php(CONVENIENCE_FEE)}</span>
                </div>
                <hr className="m-0 h-px w-full border-0 bg-[#c7d7fe]" />
                <div className="flex items-center justify-between">
                  <span className="text-[#111827]">Total</span>
                  <span className="text-xl font-bold leading-[30px] text-[#1448b3]">{php(TOTAL)}</span>
                </div>
              </div>
            </Card>

            {type === "online" && (
              <section className="flex flex-col gap-3 rounded-xl border border-solid border-[#e5e7eb] bg-white p-4">
                <h2 className="m-0 text-sm font-semibold leading-5 text-[#111827]">What happens next</h2>
                <ol className="m-0 flex list-none flex-col gap-3 p-0">
                  {[
                    ["Pay securely", `Complete checkout on ${GATEWAY_LABEL[gateway]}.`],
                    ["Instant confirmation", "Official receipt is sent to your email."],
                    ["Account activated", "Your myDMCIHomes account is created."],
                  ].map(([t, d], i) => (
                    <li key={t} className="flex gap-3 text-sm leading-5">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#e8effe] text-xs font-semibold text-[#1448b3]">
                        {i + 1}
                      </span>
                      <span className="flex flex-col">
                        <span className="font-medium text-[#111827]">{t}</span>
                        <span className="text-xs leading-[18px] text-[#535862]">{d}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        </div>
      </section>
    </ApplyLayout>
  );
}
