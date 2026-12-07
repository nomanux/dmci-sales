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
import { LINK_EXPIRY_DAYS } from "@/linkExpiry";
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
 * Review Invite checks the required fields and opens one popup with
 * everything the client gets: Send to, the link and QR code, and the details
 * (Back to Edit / Confirm and Send). Sending closes it and shows a success
 * banner on the page.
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

/** Links stay open this many days after sending (shared with the seller portal). */
const LINK_DAYS = LINK_EXPIRY_DAYS;
const expiryFrom = (sent: Date) => {
  const d = new Date(sent);
  d.setDate(d.getDate() + LINK_DAYS);
  return d;
};
const shortDate = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const peso = (n: number) => `PHP ${n.toLocaleString("en-US")}`;

/**
 * One popup for the whole send step: Send to, the link and QR code (copy icon)
 * and the details together. Confirm and Send emails it and closes the popup.
 */
function SendDialog({
  appType,
  form,
  link,
  onBack,
  onConfirm,
}: {
  appType: AppType;
  form: FormState;
  /** The link the client will get (made when the popup opens). */
  link: string;
  onBack: () => void;
  onConfirm: () => void;
}) {
  const [copied, setCopied] = useState(false);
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
  const url = `https://${link}`;

  function copy() {
    navigator.clipboard?.writeText(url).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      },
      () => undefined,
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c111d]/60 p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="send-dialog-title"
      onClick={onBack}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-[480px] flex-col overflow-hidden rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-0 border-b border-solid border-[#e9eaeb] px-6 py-4">
          <div className="flex flex-col gap-1">
            <h2 id="send-dialog-title" className="m-0 text-lg font-semibold leading-7 text-[#181d27]">
              Review and send
            </h2>
            <p className="m-0 text-sm leading-5 text-[#535862]">The client gets this link with these details and cannot change them.</p>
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
          {/* Flat, no nested cards: QR on the left; recipient and link on the right. */}
          <div className="flex items-center gap-5">
            <div className="shrink-0 rounded-lg bg-[#f5f5f6] p-2.5">
              <div className="rounded bg-white p-1.5">
                <QrCode value={url} size={80} />
              </div>
            </div>
            {/* Label above value, so the email and link get the full width. */}
            <dl className="m-0 flex min-w-0 flex-1 flex-col gap-2.5">
              <div className="flex min-w-0 flex-col">
                <dt className="text-xs leading-[18px] text-[#717680]">Send to</dt>
                <dd className="m-0 break-all text-sm font-semibold leading-5 text-[#181d27]">{form.email.trim()}</dd>
              </div>
              <div className="flex min-w-0 flex-col">
                <dt className="text-xs leading-[18px] text-[#717680]">Link</dt>
                <dd className="m-0 flex min-w-0 items-center gap-1.5">
                  <span className="truncate text-sm font-medium leading-5 text-[#1448b3]">{link}</span>
                  <button
                    type="button"
                    aria-label={copied ? "Link copied" : "Copy link"}
                    title={copied ? "Copied" : "Copy link"}
                    onClick={copy}
                    className={`flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-solid p-0 [&_svg]:size-3.5 ${
                      copied ? "border-[#abefc6] bg-[#ecfdf3] text-[#067647]" : "border-[#d5d7da] bg-white text-[#414651] hover:bg-[#fafafa]"
                    }`}
                  >
                    {copied ? <CheckIcon /> : <CopyIcon />}
                  </button>
                </dd>
              </div>
              <div className="flex min-w-0 flex-col">
                <dt className="text-xs leading-[18px] text-[#717680]">Expires</dt>
                <dd className="m-0 text-sm leading-5 text-[#414651]">
                  {shortDate(expiryFrom(new Date()))} <span className="text-[#717680]">· {LINK_DAYS} days after sending</span>
                </dd>
              </div>
            </dl>
          </div>

          {/* Details: two columns, label over value, separated by a rule instead of a card. */}
          <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-3 border-0 border-t border-solid border-[#e9eaeb] pt-4">
            {rows.map(([k, v]) => (
              <div key={k} className={`flex min-w-0 flex-col ${k === "Application Type" || k === "Unit" ? "col-span-2" : ""}`}>
                <dt className="text-xs leading-[18px] text-[#535862]">{k}</dt>
                <dd className="m-0 text-sm font-medium leading-5 text-[#181d27]">{v}</dd>
              </div>
            ))}
          </dl>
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
  /** Code for the link shown in the popup; made when the popup opens. */
  const [code, setCode] = useState("");
  /** Email of the last invite sent, for the success banner. */
  const [sentTo, setSentTo] = useState<string | null>(null);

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
    if (Object.keys(errors).length === 0) {
      setCode(newCode());
      setReviewing(true);
    }
  }

  /** Confirm and Send: save the link, email it, close the popup and show the banner. */
  function send() {
    const expires = expiryFrom(new Date());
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
    setSentTo(form.email.trim());
    setReviewing(false);
    setAttempted(false);
    setForm(emptyForm);
    setAppType("rto");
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

        {sentTo && (
          <div role="status" className="flex items-center gap-3 rounded-xl border border-solid border-[#abefc6] bg-[#ecfdf3] px-4 py-3">
            <img src={checkCircle} alt="" width={20} height={20} className="block size-5 shrink-0" />
            <p className="m-0 flex-1 text-sm leading-5 text-[#067647]">
              <span className="font-semibold">Invitation sent</span> to {sentTo}.{" "}
              {/* Demo only: opens the dummy mailbox. Remove once real email is wired in. */}
              <a href={hrefFor("mail")} target="_blank" rel="noreferrer" className="font-medium text-[#1448b3] no-underline hover:underline">
                View email (demo)
              </a>
            </p>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setSentTo(null)}
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-0 hover:bg-[#dcfae6]"
            >
              <img src={xClose} alt="" width={20} height={20} className="block size-5 opacity-60" />
            </button>
          </div>
        )}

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
      {reviewing && (
        <SendDialog appType={appType} form={form} link={inviteUrl(code)} onBack={() => setReviewing(false)} onConfirm={send} />
      )}
    </AdminLayout>
  );
}
