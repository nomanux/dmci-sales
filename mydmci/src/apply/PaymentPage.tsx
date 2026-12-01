import { useId, useRef, useState, type ReactNode } from "react";
import Select from "@/Select";
import Input from "@/Input";
import DatePicker from "@/DatePicker";
import { AlertCircleIcon, CheckIcon, TrashIcon } from "@/icons";
import { navigate } from "../router";
import { loadInvite } from "../invite";
import ApplyLayout from "./ApplyLayout";
import { sendMail, todayIso, loadDraft, saveDraft } from "./tisData";
import mayaLogo from "../assets/maya-business-logo.png";
import paynamicsLogo from "../assets/paynamics-logo.png";
import checkWhite from "../assets/icons/check-white-small.svg";
import lockIcon from "../assets/icons/square-lock-01.svg";
import plusBrand from "../assets/icons/plus-brand-dark.svg";
import dotGray from "../assets/icons/dot-gray-4.svg";

/**
 * /mydmci/payment/:code: reservation fee payment after the RA form.
 * Figma: DMCI-SID-Portal, "Choose Payment Type" 163863:108309 and
 * "Choose Payment Type_Online Payment_Select Payment Gateway" 163849:104767,
 * "Offline Payment — Selected" 163890:87497 (empty) and 163890:105154 (slip uploaded).
 *
 * Manual payment: the client pays at the bank, then enters the payment details and
 * uploads the slip. Treasury confirms it, so the account set-up email waits for that.
 *
 * UI only, no validation: Proceed with Payment always continues, "sends"
 * the set-up-account email and opens the payment successful screen.
 */

type PayType = "online" | "manual";
type Gateway = "maya" | "paynamics";

const RESERVATION_FEE = 28000;
const CONVENIENCE_FEE = 210;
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

/** DMCI bank account for manual payments (sample until it comes from payment configuration). */
const BANK = { payTo: "DMCI Project Developers", bank: "BPI", accountNo: "021445354545" };
const CHANNELS = [
  { value: "Local Bank", label: "Local Bank" },
  { value: "Remittance", label: "Remittance" },
  { value: "GCash", label: "GCash" },
];
const MAX_SLIP_BYTES = 5 * 1024 * 1024;
const SLIP_TYPES = ["image/jpeg", "image/png"];

interface Slip {
  name: string;
  size: number;
  url: string;
}

const kb = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

function ManualField({ label, hint, error, htmlFor, children }: { label: string; hint?: string; error?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className={`flex min-w-0 flex-1 flex-col gap-1.5 ${error ? "[&_.select-trigger]:!border-[#f04438] [&_.input-field]:!border-[#f04438] [&_.date-picker-trigger]:!border-[#f04438]" : ""}`}>
      <label htmlFor={htmlFor} className="flex gap-0.5 text-sm font-medium leading-5 text-[#414651]">
        {label}
        <span aria-hidden className="text-[#10398e]">
          *
        </span>
      </label>
      {children}
      {error ? (
        <p className="m-0 text-sm leading-5 text-[#d92d20]">{error}</p>
      ) : (
        hint && <p className="m-0 text-sm leading-5 text-[#535862]">{hint}</p>
      )}
    </div>
  );
}

export default function PaymentPage({ code }: { code: string }) {
  const invite = loadInvite(code);
  const [type, setType] = useState<PayType | null>(null);
  const [gateway, setGateway] = useState<Gateway>("maya");
  const [agreed, setAgreed] = useState(false);

  // Manual payment
  const [channel, setChannel] = useState("Local Bank");
  const [amountPaid, setAmountPaid] = useState(RESERVATION_FEE.toLocaleString("en-US", { minimumFractionDigits: 2 }));
  const [datePaid, setDatePaid] = useState("");
  const [referenceNo, setReferenceNo] = useState("");
  const [slip, setSlip] = useState<Slip | null>(null);
  const [slipError, setSlipError] = useState<string | null>(null);
  const [attempted, setAttempted] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const ids = { amount: useId(), date: useId(), ref: useId(), channel: useId() };

  const manualErrors = {
    channel: channel ? undefined : "Required",
    amount: Number(amountPaid.replace(/,/g, "")) > 0 ? undefined : "Enter the amount you paid",
    date: datePaid ? undefined : "Required",
    ref: referenceNo.trim() ? undefined : "Required",
    slip: slip ? undefined : "Upload the deposit slip or receipt",
  };
  const manualErr = (k: keyof typeof manualErrors) => (attempted ? manualErrors[k] : undefined);

  function pickSlip(file: File | undefined) {
    if (!file) return;
    if (!SLIP_TYPES.includes(file.type)) return setSlipError("Use a JPEG, JPG or PNG file.");
    if (file.size > MAX_SLIP_BYTES) return setSlipError("The file is larger than 5 MB.");
    setSlipError(null);
    if (slip) URL.revokeObjectURL(slip.url);
    setSlip({ name: file.name, size: file.size, url: URL.createObjectURL(file) });
  }

  function removeSlip() {
    if (slip) URL.revokeObjectURL(slip.url);
    setSlip(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function proceed() {
    const draft = loadDraft(code);
    if (type === "manual") {
      setAttempted(true);
      if (Object.values(manualErrors).some(Boolean)) return;
      // Treasury confirms first; the set-up email goes out after confirmation.
      // Meanwhile the client gets an acknowledgement email (Figma 163904:136066).
      saveDraft(code, {
        ...draft,
        paymentPending: true,
        manualPayment: {
          channel,
          amount: amountPaid,
          datePaid,
          referenceNo: referenceNo.trim(),
          submissionRef: `MP-${Math.floor(100000 + Math.random() * 900000)}`,
          submittedOn: todayIso(),
        },
      });
      sendMail({ kind: "manual-payment-submitted", code, sentOn: todayIso() });
      navigate(`payment/${code}/success`);
      return;
    }
    saveDraft(code, {
      ...draft,
      paymentPending: false,
      onlinePayment: { paymentId: crypto.randomUUID(), amount: total, paidAt: new Date().toISOString() },
    });
    // An existing customer already has an account, so there is no set-up email.
    if (!draft.existing) sendMail({ kind: "account-setup", code, sentOn: todayIso() });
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

  // The convenience fee is a gateway charge; a manual bank payment is the reservation fee only.
  const fee = type === "manual" ? 0 : CONVENIENCE_FEE;
  const total = RESERVATION_FEE + fee;

  const manualPanel = (
    <div className="flex flex-col gap-6 rounded-lg border border-solid border-[#e5e7eb] bg-white p-6">
      {/* Bank Transfer Details */}
      <div className="flex flex-col gap-4">
        <h3 className="m-0 text-base font-semibold leading-6 text-[#181d27]">Bank Transfer Details</h3>
        <div className="flex flex-col gap-1.5 rounded-lg bg-[#f9fafb] px-5 py-3">
          <Row label="Amount">{RESERVATION_FEE.toLocaleString("en-US")}</Row>
          <Row label="Note">To be paid in PHP</Row>
          <Row label="Pay To">{BANK.payTo}</Row>
          <Row label="Bank">{BANK.bank}</Row>
          <Row label="Account No.">{BANK.accountNo}</Row>
          <Row label="Reference">TIS-0001</Row>
        </div>
      </div>

      {/* Payment Details */}
      <div className="flex flex-col gap-4">
        <h3 className="m-0 text-base font-semibold leading-6 text-[#181d27]">Payment Details</h3>
        <ManualField label="Channel" error={manualErr("channel")}>
          <Select size="md" aria-label="Channel" options={CHANNELS} value={channel} onChange={setChannel} />
        </ManualField>
        <div className="flex flex-col gap-4 sm:flex-row sm:gap-5">
          <ManualField label="Amount Paid" htmlFor={ids.amount} error={manualErr("amount")}>
            <Input
              id={ids.amount}
              size="md"
              inputMode="decimal"
              className="[&_.input-field]:!bg-white"
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
            />
          </ManualField>
          <ManualField label="Date Paid" error={manualErr("date")}>
            <DatePicker size="md" aria-label="Date Paid" placeholder="MM/DD/YYYY" max={new Date().toISOString().slice(0, 10)} value={datePaid} onChange={setDatePaid} />
          </ManualField>
        </div>
        <ManualField label="Reference No." htmlFor={ids.ref} hint="Found on your deposit slip or bank transfer confirmation." error={manualErr("ref")}>
          <Input
            id={ids.ref}
            size="md"
            className="[&_.input-field]:!bg-white"
            placeholder="e.g. DEP-778812"
            value={referenceNo}
            onChange={(e) => setReferenceNo(e.target.value)}
          />
        </ManualField>
      </div>

      {/* Proof of Payment */}
      <div className="flex flex-col gap-4">
        <h3 className="m-0 text-base font-semibold leading-6 text-[#181d27]">Proof of Payment</h3>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => pickSlip(e.target.files?.[0])}
        />
        {slip ? (
          <div className="flex items-center gap-3 rounded-xl border border-solid border-[#d4e1fc] bg-[#f0f5ff] p-3">
            <img src={slip.url} alt="Deposit slip preview" className="block size-14 shrink-0 rounded-lg border border-solid border-[#e5e7eb] bg-white object-cover" />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium leading-5 text-[#181d27]">{slip.name}</span>
              <span className="flex items-center gap-1.5 text-[13px] leading-[18px] text-[#079455]">
                <CheckIcon className="size-3.5" />
                Uploaded · {kb(slip.size)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="shrink-0 cursor-pointer rounded-md border-0 bg-transparent px-2 py-1 text-[13px] font-semibold leading-[19.5px] text-[#1448b3] hover:bg-[#e8effe]"
            >
              Replace
            </button>
            <button
              type="button"
              aria-label="Remove file"
              onClick={removeSlip}
              className="flex shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-1.5 text-[#717680] hover:bg-[#e8effe] hover:text-[#414651]"
            >
              <TrashIcon className="size-[18px]" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              pickSlip(e.dataTransfer.files?.[0]);
            }}
            className={`flex h-[200px] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-[#f0f5ff] px-6 py-4 font-sans ${
              manualErr("slip") || slipError ? "border-[#f04438]" : "border-[#6293f8]"
            }`}
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-[#d4e1fc]">
              <img src={plusBrand} alt="" width={20} height={20} className="block size-5" />
            </span>
            <span className="text-lg font-semibold leading-7 text-[#111827]">Upload deposit slip or receipt</span>
            <span className="text-sm leading-5 text-[#535862]">
              Or <span className="text-[#0a4dd7] underline">browse files</span> from your computer
            </span>
            <span className="mt-3 flex items-center gap-[5px] text-sm font-medium leading-5 text-[#374151]">
              JPEG, JPG or PNG
              <img src={dotGray} alt="" width={4} height={4} className="block size-1" />
              Max 5 MB
            </span>
          </button>
        )}
        {(slipError || manualErr("slip")) && (
          <p role="alert" className="m-0 -mt-2 text-sm leading-5 text-[#d92d20]">
            {slipError ?? manualErr("slip")}
          </p>
        )}
        <div className="flex items-start gap-1.5 rounded-xl border border-solid border-[#f79009] bg-[#fffaeb] p-4">
          <AlertCircleIcon className="mt-0.5 size-4 shrink-0 text-[#dc6803]" />
          <p className="m-0 text-sm leading-5 text-[#dc6803]">
            Treasury confirms manual payments. Your account is created after confirmation. Pay before your hold expires.
          </p>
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
                {typeOption("manual", "Manual Payment", "Upload the deposit slip or receipt", manualPanel)}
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
              <span className="text-2xl font-bold leading-8 text-[#1448b3]">{php(total)}</span>
              <span className="text-xs italic leading-[18px] text-[#1448b3]">({fee ? "Twenty-eight thousand two hundred ten pesos" : "Twenty-eight thousand pesos"})</span>
              <button
                type="button"
                onClick={proceed}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-[#06318a] px-4 text-sm font-semibold leading-5 text-white shadow-[0_1px_2px_rgba(10,13,18,0.05),inset_0_0_0_1px_rgba(10,13,18,0.18),inset_0_-2px_0_rgba(10,13,18,0.05)] hover:bg-[#052465]"
              >
                {type === "manual" ? "Submit for Verification" : "Proceed with Payment"}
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
                  <span className="text-[#111827]">{php(fee)}</span>
                </div>
                <hr className="m-0 h-px w-full border-0 bg-[#c7d7fe]" />
                <div className="flex items-center justify-between">
                  <span className="text-[#111827]">Total</span>
                  <span className="text-xl font-bold leading-[30px] text-[#1448b3]">{php(total)}</span>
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
