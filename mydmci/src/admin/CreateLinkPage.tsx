import { useMemo, useState, type ReactNode } from "react";
import Button from "@/Button";
import Select from "@/Select";
import Input from "@/Input";
import AdminLayout from "./AdminLayout";
import { hrefFor, navigate } from "../router";
import QrCode from "../QrCode";
import { inviteUrl, saveInvite } from "../invite";
import { sendMail } from "../apply/tisData";
import { toIsoDate } from "./dates";
import backChevron from "../assets/icons/back-chevron.svg";
import checkCircle from "../assets/icons/check-circle-success.svg";
import xClose from "../assets/icons/x-close.svg";
import infoCircle from "../assets/icons/info-circle-brand.svg";
import { CheckIcon, CopyIcon } from "./ClientLinkCard";

/**
 * Create Application Link at /mydmci/admin/create-link, opened from
 * "Create Link" on RTO Applications.
 * Figma: DMCI-SID-Portal, "RTO Application_Create Link" 163980:143111.
 *
 * Review Invite checks the required fields and shows a read-only summary
 * (Back to Edit / Confirm and Send). Sending shows the "Invitation
 * Sent Successfully" popup (QR, link with a copy icon), the same as the
 * seller portal's Create Client Invite (src/CreateInvitePage.tsx).
 *
 * The form matches the seller portal's Create Client Invite
 * (src/CreateInvitePage.tsx): same type cards, fields, order and hints.
 * Fields (updated design): Seller, then Project/Building, Floor/Unit,
 * Parking Slot/Unit Dress-up, Lease Term/Lease Rate, Client Email.
 * Lease Rate is optional: left empty, the unit's D365 rate is used.
 */

type AppType = "rto" | "lease-dmci" | "lease-non-dmci";

/** availableTo: which roles create this type (shown under the type cards). */
const APP_TYPES: { key: AppType; title: string; sub: string; availableTo: string; hidden?: boolean }[] = [
  { key: "rto", title: "Rent-To-Own", sub: "DMCI owned", availableTo: "Seller, Property Advisor" },
  { key: "lease-dmci", title: "Regular Leasing", sub: "DMCI owned", availableTo: "Property Advisor, Leasing" },
  // Hidden, as in the seller portal; set hidden to false to offer it again.
  { key: "lease-non-dmci", title: "Regular Leasing", sub: "non-DMCI owned (enrolled)", availableTo: "Leasing", hidden: true },
];

// Sample options until the form is wired to D365.
const opts = (values: string[]) => values.map((v) => ({ value: v, label: v }));
/** Sample staff with their role. Each application type lists only the roles allowed to create it. */
type Role = "Seller" | "Property Advisor" | "Leasing";
const STAFF: { name: string; role: Role }[] = [
  { name: "Olivia Rhye", role: "Seller" },
  { name: "Phoenix Baker", role: "Seller" },
  { name: "Lana Steiner", role: "Property Advisor" },
  { name: "Demi Wilkinson", role: "Leasing" },
  { name: "Candice Wu", role: "Leasing" },
];
const ROLES_FOR: Record<AppType, Role[]> = {
  rto: ["Seller", "Property Advisor"],
  "lease-dmci": ["Property Advisor", "Leasing"],
  "lease-non-dmci": ["Leasing"],
};
const staffOptions = (type: AppType) =>
  STAFF.filter((s) => ROLES_FOR[type].includes(s.role)).map((s) => ({ value: s.name, label: s.name }));
const PROJECTS = opts(["Allegra Garden Place", "Alder Residences", "Satori Residences", "Sonora Garden Residences"]);
const BUILDINGS = opts(["AGP-00A", "AGP-00B", "AGP-00C"]);
const FLOORS = opts(["9F", "15F", "18F", "22F"]);
/** DMCI owned units (RTO and Regular Leasing: DMCI owned) and enrolled units (non-DMCI owned). */
const DMCI_UNITS = ["AGP-00A-C-22023", "AGP-00A-C-22024", "AGP-00B-C-18011", "AGP-00B-C-18015"];
const ENROLLED_UNITS = ["AGP-00C-E-09012", "AGP-00C-E-15020"];
const unitOptions = (type: AppType) => opts(type === "lease-non-dmci" ? ENROLLED_UNITS : DMCI_UNITS);
/** Type of unit comes with the unit (D365 property master); the seller does not pick it. */
const UNIT_TYPES: Record<string, string> = {
  "AGP-00A-C-22023": "1 Bedroom",
  "AGP-00A-C-22024": "2 Bedroom",
  "AGP-00B-C-18011": "Studio",
  "AGP-00B-C-18015": "1 Bedroom",
  "AGP-00C-E-09012": "Studio",
  "AGP-00C-E-15020": "2 Bedroom",
};
const PARKING = opts(["P1-014", "P1-022", "P2-031"]);
const DRESS_UP = opts(["Bare", "Semi-furnished", "Fully furnished"]);
const LEASE_TERMS = opts(["12 months", "24 months", "36 months", "60 months"]);
/** Monthly rates (PHP) from the D365 rate list. */
const LEASE_RATES = [25000, 30000, 35000, 40000, 45000].map((n) => ({ value: String(n), label: `PHP ${n.toLocaleString("en-US")}` }));
/** The unit's own D365 rate, used when Lease Rate is left empty. */
const UNIT_RATES: Record<string, number> = {
  "AGP-00A-C-22023": 25000,
  "AGP-00A-C-22024": 30000,
  "AGP-00B-C-18011": 25000,
  "AGP-00B-C-18015": 35000,
  "AGP-00C-E-09012": 25000,
  "AGP-00C-E-15020": 40000,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldKey = "seller" | "project" | "building" | "floor" | "unit" | "parking" | "dressUp" | "leaseTerm" | "leaseRate" | "email";
type FormState = Record<FieldKey, string>;

const REQUIRED: FieldKey[] = ["seller", "project", "building", "floor", "unit", "dressUp", "leaseTerm", "email"];

/** "25,000" or "25000" -> 25000; NaN when not a number. */
const parseRate = (v: string) => Number(v.replace(/,/g, "").trim());
/** The rate that goes on the link: the one picked, else the unit's D365 rate. */
const rateFor = (form: FormState) => parseRate(form.leaseRate) || UNIT_RATES[form.unit] || 0;

const INVALID = "[&_.select-trigger]:!border-[#f04438] [&_.input-field]:!border-[#f04438] [&_.date-picker-trigger]:!border-[#f04438]";

function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex min-w-0 flex-col gap-1 ${error ? INVALID : ""}`}>
      <span className="flex items-center gap-0.5 text-sm font-medium leading-5 text-[#414651]">
        {label}
        {required && <span className="text-[#10398e]">*</span>}
      </span>
      {children}
      {error ? (
        <span className="text-xs leading-[18px] text-[#d92d20]">{error}</span>
      ) : (
        hint && <span className="text-xs leading-[18px] text-[#535862]">{hint}</span>
      )}
    </div>
  );
}

/** One application type card, styled like the seller portal's Create Client Invite. */
function TypeCard({ type, selected, onSelect }: { type: (typeof APP_TYPES)[number]; selected: boolean; onSelect: () => void }) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-xl border border-solid px-4 py-3 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#1448b3]/15 ${
        selected ? "border-[#1448b3] bg-[#eef4ff]" : "border-[#e9eaeb] bg-white hover:border-[#d5d7da]"
      }`}
    >
      <input type="radio" name="application-type" checked={selected} onChange={onSelect} className="sr-only" />
      <span
        aria-hidden
        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${selected ? "bg-[#10398e]" : "border border-solid border-[#d5d7da] bg-white"}`}
      >
        {selected && <span className="size-2 rounded-full bg-white" />}
      </span>
      <span className="flex flex-col gap-1">
        <span className={`text-base leading-6 ${selected ? "font-semibold text-[#181d27]" : "text-[#414651]"}`}>{type.title}</span>
        <span className="text-xs leading-[18px] text-[#717680]">{type.sub}</span>
      </span>
    </label>
  );
}

function CardHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between border-0 border-b border-solid border-[#e5e7eb] px-5 py-2.5">
      <h2 className="m-0 text-base font-semibold leading-6 text-[#374151]">{title}</h2>
      {children}
    </div>
  );
}

/** The popup after Generate and Send, matching the seller portal's sent popup. */
function LinkSentDialog({
  link,
  email,
  expires,
  onClose,
  onCreateAnother,
}: {
  link: string;
  email: string;
  expires: string;
  onClose: () => void;
  onCreateAnother: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const url = `https://${link}`;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c111d]/60 p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="link-sent-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-[400px] flex-col items-center gap-5 overflow-y-auto rounded-xl bg-white p-6 text-center shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-4 top-4 flex size-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-0 hover:bg-[#fafafa]"
        >
          <img src={xClose} alt="" width={20} height={20} className="block size-5 opacity-60" />
        </button>
        <span className="flex size-12 items-center justify-center rounded-full bg-[#ecfdf3]">
          <img src={checkCircle} alt="" width={24} height={24} className="block size-6" />
        </span>
        <div className="flex flex-col gap-1">
          <h2 id="link-sent-title" className="m-0 text-lg font-semibold leading-7 text-[#181d27]">
            Invitation Sent Successfully
          </h2>
          <p className="m-0 text-sm leading-5 text-[#535862]">The invitation has been successfully sent to the client email.</p>
        </div>
        <div className="rounded-[5px] border-[0.6px] border-solid border-[#e9eaeb] bg-white p-3">
          <QrCode value={url} />
        </div>
        <div className="flex w-full flex-col gap-1.5 text-left">
          <span className="text-sm font-medium leading-5 text-[#414651]">Link</span>
          {/* Copy sits inside the link field, on the right. */}
          <div className="relative">
            <Input size="md" className="!bg-white [&_input]:pr-10" readOnly value={link} aria-label="Link" onFocus={(e) => e.currentTarget.select()} />
            <button
              type="button"
              aria-label={copied ? "Link copied" : "Copy link"}
              title={copied ? "Copied" : "Copy link"}
              onClick={() => {
                navigator.clipboard?.writeText(url).then(
                  () => {
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 1600);
                  },
                  () => undefined,
                );
              }}
              className="absolute right-1 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border-0 bg-white p-0 text-[#717680] hover:bg-[#f5f5f6] hover:text-[#1448b3]"
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
            </button>
          </div>
          <span className="text-xs leading-[18px] text-[#535862]">
            Sent by email to {email}
            {/* Demo only: opens the dummy mailbox. Remove once real email is wired in. */}
            {" · "}
            <a href={hrefFor("mail")} target="_blank" rel="noreferrer" className="font-medium text-[#1448b3] no-underline hover:underline">
              View email (demo)
            </a>
          </span>
        </div>
        <p className="m-0 w-full rounded-lg bg-[#fafafa] px-3 py-2 text-left text-xs leading-5 text-[#535862]">
          Expires {expires}. No need to resend while the link is active.
        </p>
        <div className="flex w-full gap-3">
          <Button variant="secondary" size="md" className="flex-1" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" size="md" className="flex-1" onClick={onCreateAnother}>
            Create Another Link
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Links stay open this many days after sending. */
const LINK_DAYS = 30;
const expiryFrom = (sent: Date) => {
  const d = new Date(sent);
  d.setDate(d.getDate() + LINK_DAYS);
  return d;
};
const shortDate = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const peso = (n: number) => `PHP ${n.toLocaleString("en-US")}`;

/** Review before sending: what the client will get, read only. */
function ReviewDialog({
  appType,
  form,
  onBack,
  onConfirm,
}: {
  appType: AppType;
  form: FormState;
  onBack: () => void;
  onConfirm: () => void;
}) {
  const type = APP_TYPES.find((t) => t.key === appType)!;
  const unitType = UNIT_TYPES[form.unit];
  const rows: [string, string][] = [
    ["Application Type", `${type.title} · ${type.sub}`],
    ["Seller", form.seller],
    ["Project", form.project],
    ["Building", form.building],
    ["Floor", form.floor],
    ["Unit", unitType ? `${form.unit} · ${unitType}` : form.unit],
    ["Parking Slot", form.parking || "None"],
    ["Unit Dress-up", form.dressUp],
    ["Lease Term", form.leaseTerm],
    ["Lease Rate", `${peso(rateFor(form))} / month${form.leaseRate ? "" : " (unit rate)"}`],
  ];
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c111d]/60 p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-title"
      onClick={onBack}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-[480px] flex-col overflow-hidden rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-0 border-b border-solid border-[#e9eaeb] px-6 py-4">
          <div className="flex flex-col gap-1">
            <h2 id="review-title" className="m-0 text-lg font-semibold leading-7 text-[#181d27]">
              Review before sending
            </h2>
            <p className="m-0 text-sm leading-5 text-[#535862]">The client gets these details with the link and cannot change them.</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onBack}
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-0 hover:bg-[#fafafa]"
          >
            <img src={xClose} alt="" width={20} height={20} className="block size-5 opacity-60" />
          </button>
        </div>

        <div className="flex flex-col gap-4 overflow-y-auto px-6 py-4">
          {/* The address is the easiest thing to get wrong, so it comes first and stands out. */}
          <div className="flex flex-col gap-0.5 rounded-lg border border-solid border-[#b2ccff] bg-[#eef4ff] px-4 py-3">
            <span className="text-xs leading-[18px] text-[#535862]">Send to</span>
            <span className="break-all text-base font-semibold leading-6 text-[#10398e]">{form.email.trim()}</span>
          </div>

          <dl className="m-0 flex flex-col">
            {rows.map(([k, v]) => (
              <div key={k} className="flex items-start justify-between gap-4 border-0 border-b border-solid border-[#f2f4f7] py-2.5 last:border-b-0">
                <dt className="text-sm leading-5 text-[#535862]">{k}</dt>
                <dd className="m-0 text-right text-sm font-medium leading-5 text-[#181d27]">{v}</dd>
              </div>
            ))}
          </dl>

          <p className="m-0 rounded-lg bg-[#fafafa] px-3 py-2 text-xs leading-5 text-[#535862]">
            The link and QR code are emailed to the client and expire on {shortDate(expiryFrom(new Date()))} ({LINK_DAYS} days after sending).
          </p>
        </div>

        <div className="flex gap-3 border-0 border-t border-solid border-[#e9eaeb] px-6 py-4">
          <Button variant="secondary" size="md" className="flex-1" onClick={onBack}>
            Back to Edit
          </Button>
          <Button variant="primary" size="md" className="flex-1" onClick={onConfirm}>
            Confirm and Send
          </Button>
        </div>
      </div>
    </div>
  );
}

const newCode = () => Math.random().toString(36).slice(2, 6).toUpperCase();

export default function CreateLinkPage() {
  const [appType, setAppType] = useState<AppType>("rto");
  const emptyForm: FormState = {
    seller: STAFF[0].name,
    project: "",
    unit: "",
    parking: "",
    dressUp: "",
    leaseTerm: "",
    building: "",
    floor: "",
    leaseRate: "",
    email: "",
  };
  const [form, setForm] = useState<FormState>(emptyForm);
  const [attempted, setAttempted] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [created, setCreated] = useState<{ link: string; email: string; expires: string } | null>(null);

  const selectedType = APP_TYPES.find((t) => t.key === appType)!;
  const set = (key: FieldKey) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  function changeType(next: AppType) {
    setAppType(next);
    setForm((f) => ({
      ...f,
      seller: staffOptions(next).some((o) => o.value === f.seller) ? f.seller : (staffOptions(next)[0]?.value ?? ""),
      unit: unitOptions(next).some((o) => o.value === f.unit) ? f.unit : "",
    }));
  }

  const errors = useMemo(() => {
    const e: Partial<Record<FieldKey, string>> = {};
    for (const key of REQUIRED) if (!form[key].trim()) e[key] = "Required";
    if (form.email.trim() && !EMAIL_RE.test(form.email.trim())) e.email = "Enter a valid email";
    return e;
  }, [form]);
  const err = (key: FieldKey) => (attempted ? errors[key] : undefined);

  /** Review Invite: check the fields, then show the summary. */
  function review() {
    setAttempted(true);
    if (Object.keys(errors).length === 0) setReviewing(true);
  }

  /** Confirm and Send: create the link, email it, show the sent popup. */
  function send() {
    setReviewing(false);
    const expires = expiryFrom(new Date());
    const code = newCode();
    saveInvite({
      code,
      type: appType,
      seller: form.seller,
      email: form.email.trim(),
      project: form.project,
      // Floor is no longer asked (wireframe 2c); the unit carries it.
      building: form.building,
      floor: form.floor,
      unit: form.unit,
      parking: form.parking,
      dressUp: form.dressUp,
      leaseTerm: form.leaseTerm,
      leaseRate: rateFor(form),
      unitType: UNIT_TYPES[form.unit] ?? "",
      paymentTerms: "Monthly",
      sentOn: toIsoDate(new Date()),
      expires: toIsoDate(expires),
    });
    sendMail({ kind: "invite", code, sentOn: toIsoDate(new Date()) });
    setCreated({
      link: inviteUrl(code),
      email: form.email.trim(),
      expires: shortDate(expires),
    });
  }

  return (
    <AdminLayout
      active="rto-applications"
      breadcrumb={["Dashboard", { label: "RTO Applications", route: "admin" }, "Create Link"]}
    >
      <div className="flex flex-col gap-4 px-6 pb-6 pt-4">
        {/* Title row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Back to RTO Applications"
              onClick={() => navigate("admin")}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-solid border-[#d5d7da] bg-white p-0 hover:bg-[#fafafa]"
            >
              <img src={backChevron} alt="" width={20} height={20} className="block size-5" />
            </button>
            <h1 className="m-0 text-xl font-semibold leading-[30px] text-[#181d27]">Create Application Link</h1>
          </div>
        </div>

        <div className="flex flex-col items-start gap-5 lg:flex-row">
          {/* Form */}
          <section className="flex w-full min-w-0 flex-1 flex-col rounded-xl border border-solid border-[#e9eaeb] bg-white">
            <CardHeader title="New Application Link" />
            <div className="flex flex-col gap-4 p-4">
              <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
                <legend className="mb-1.5 p-0 text-sm font-medium leading-5 text-[#414651]">Application Type</legend>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {APP_TYPES.filter((t) => !t.hidden).map((t) => (
                    <TypeCard key={t.key} type={t} selected={appType === t.key} onSelect={() => changeType(t.key)} />
                  ))}
                </div>
              </fieldset>

              {/* Who can create the selected type. */}
              <p className="m-0 flex items-center gap-2 rounded-lg bg-[#eef4ff] px-4 py-3 text-sm leading-5 text-[#1448b3]">
                <img src={infoCircle} alt="" width={20} height={20} className="block size-5 shrink-0" />
                <span>
                  <span className="font-semibold">{selectedType.title}:</span> Available for {selectedType.availableTo}
                </span>
              </p>

              <Field label="Seller" required error={err("seller")}>
                <Select size="md" aria-label="Seller" options={staffOptions(appType)} value={form.seller} onChange={set("seller")} />
              </Field>

              <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
                <Field label="Project" required error={err("project")}>
                  <Select size="md" aria-label="Project" options={PROJECTS} value={form.project} onChange={set("project")} />
                </Field>
                <Field label="Building" required error={err("building")}>
                  <Select size="md" aria-label="Building" options={BUILDINGS} value={form.building} onChange={set("building")} />
                </Field>
                <Field label="Floor" required error={err("floor")}>
                  <Select size="md" aria-label="Floor" options={FLOORS} value={form.floor} onChange={set("floor")} />
                </Field>
                <Field label="Unit" required hint="Units flagged for lease only" error={err("unit")}>
                  <Select size="md" aria-label="Unit" options={unitOptions(appType)} value={form.unit} onChange={set("unit")} />
                </Field>
                <Field label="Parking Slot">
                  <Select size="md" aria-label="Parking Slot" options={PARKING} value={form.parking} onChange={set("parking")} />
                </Field>
                <Field label="Unit Dress-up" required error={err("dressUp")}>
                  <Select size="md" aria-label="Unit Dress-up" options={DRESS_UP} value={form.dressUp} onChange={set("dressUp")} />
                </Field>
                <Field label="Lease Term" required hint={appType === "rto" ? "From the RTO term list" : "From the leasing term list"} error={err("leaseTerm")}>
                  <Select size="md" aria-label="Lease Term" options={LEASE_TERMS} value={form.leaseTerm} onChange={set("leaseTerm")} />
                </Field>
                <Field label="Lease Rate">
                  <Select size="md" aria-label="Lease Rate" options={LEASE_RATES} value={form.leaseRate} onChange={set("leaseRate")} />
                </Field>
                <div className="md:col-span-2">
                  <Field label="Client Email" required error={err("email")}>
                    <Input
                      size="md"
                      type="email"
                      className="!bg-white"
                      inputMode="email"
                      aria-label="Client Email"
                      placeholder="client@example.com"
                      value={form.email}
                      onChange={(e) => set("email")(e.target.value)}
                    />
                  </Field>
                </div>
              </div>
            </div>
            {/* Actions stay in view at the bottom while the form scrolls (wireframe 2c). */}
            <div className="sticky bottom-0 flex items-center justify-end gap-3 rounded-b-xl border-0 border-t border-solid border-[#e9eaeb] bg-white px-4 py-3">
              {attempted && Object.keys(errors).length > 0 && (
                <span role="alert" className="mr-auto text-sm leading-5 text-[#d92d20]">
                  Fill in the fields marked in red.
                </span>
              )}
              <Button variant="secondary" size="sm" className="h-9" onClick={() => navigate("admin")}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" className="h-9" onClick={review}>
                Review Invite
              </Button>
            </div>
          </section>


        </div>
      </div>
      {reviewing && <ReviewDialog appType={appType} form={form} onBack={() => setReviewing(false)} onConfirm={send} />}
      {created && (
        <LinkSentDialog
          {...created}
          // Like the seller portal: Close goes back to the list.
          onClose={() => navigate("admin")}
          onCreateAnother={() => {
            setCreated(null);
            setAttempted(false);
            setForm(emptyForm);
            setAppType("rto");
          }}
        />
      )}
    </AdminLayout>
  );
}
