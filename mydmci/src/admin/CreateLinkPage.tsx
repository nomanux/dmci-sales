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
import homeSmileIcon from "../assets/icons/home-smile.svg";
import buildingIcon from "../assets/icons/building-07.svg";
import userSquareIcon from "../assets/icons/user-square.svg";

const TYPE_ICON: Record<AppType, string> = {
  rto: homeSmileIcon,
  "lease-dmci": buildingIcon,
  "lease-non-dmci": userSquareIcon,
};

/**
 * Create Application Link at /mydmci/admin/create-link, opened from
 * "Create Link" on RTO Applications.
 * Figma: DMCI-SID-Portal, "RTO Application_Create Link" 163980:143111.
 *
 * Generate and Send checks the required fields, then shows the Link Created
 * card (QR, link, Copy Link) beside the form.
 */

type AppType = "rto" | "lease-dmci" | "lease-non-dmci";

/** availableTo: which roles create this type (Admin wireframe 2c). */
const APP_TYPES: { key: AppType; title: string; sub: string; availableTo: string }[] = [
  { key: "rto", title: "Rent-To-Own", sub: "DMCI owned", availableTo: "Seller, Property Advisor" },
  { key: "lease-dmci", title: "Regular Leasing", sub: "DMCI owned", availableTo: "Property Advisor, Leasing" },
  { key: "lease-non-dmci", title: "Regular Leasing", sub: "non-DMCI owned (enrolled)", availableTo: "Leasing" },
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
/** Field label: who is tied to the application for this type. */
const SELLER_LABEL: Record<AppType, string> = {
  rto: "Seller / Property Advisor",
  "lease-dmci": "Property Advisor / Leasing",
  "lease-non-dmci": "Leasing Officer",
};
const staffOptions = (type: AppType) =>
  STAFF.filter((s) => ROLES_FOR[type].includes(s.role)).map((s) => ({ value: s.name, label: `${s.name} (${s.role})` }));
const PROJECTS = opts(["Allegra Garden Place", "Alder Residences", "Satori Residences", "Sonora Garden Residences"]);
const FLOORS = opts(["5th Floor", "8th Floor", "12th Floor", "18th Floor", "22nd Floor"]);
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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldKey = "seller" | "project" | "floor" | "unit" | "parking" | "dressUp" | "leaseTerm" | "leaseRate" | "email";
type FormState = Record<FieldKey, string>;

const REQUIRED: FieldKey[] = ["seller", "project", "floor", "unit", "dressUp", "leaseTerm", "leaseRate", "email"];

/** "25,000" or "25000" -> 25000; NaN when not a number. */
const parseRate = (v: string) => Number(v.replace(/,/g, "").trim());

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

/**
 * One application type tile. Filled grey with no border, so it never reads as
 * an input box; the selected tile gets a brand ring and a check mark.
 * A native radio keeps arrow-key and screen reader behaviour.
 */
function TypeTile({ type, selected, onSelect }: { type: (typeof APP_TYPES)[number]; selected: boolean; onSelect: () => void }) {
  return (
    <label
      className={`relative flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl px-3.5 py-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#1448b3] ${
        selected ? "bg-[#eef4ff] ring-2 ring-inset ring-[#1448b3]" : "bg-[#f5f5f6] hover:bg-[#eceef1]"
      }`}
    >
      <input type="radio" name="application-type" checked={selected} onChange={onSelect} className="sr-only" />
      <span
        aria-hidden
        className={`flex size-10 shrink-0 items-center justify-center rounded-full ${selected ? "bg-white" : "bg-white/70"}`}
      >
        <img src={TYPE_ICON[type.key]} alt="" width={20} height={20} className={`block size-5 ${selected ? "" : "opacity-60"}`} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col pr-6">
        <span className={`text-sm leading-5 ${selected ? "font-semibold text-[#10398e]" : "font-medium text-[#181d27]"}`}>{type.title}</span>
        <span className="text-xs leading-[18px] text-[#535862]">{type.sub}</span>
        <span className="text-xs leading-[18px] text-[#85888e]">For {type.availableTo}</span>
      </span>
      <span
        aria-hidden
        className={`absolute right-3 top-3 flex size-5 items-center justify-center rounded-full ${
          selected ? "bg-[#10398e]" : "border-[1.5px] border-solid border-[#c4c7cc] bg-white"
        }`}
      >
        {selected && (
          <svg viewBox="0 0 12 12" width="12" height="12" fill="none" className="block">
            <path d="M2.5 6.2 5 8.5l4.5-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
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

function LinkCreatedCard({ link, email, expires }: { link: string; email: string; expires: string }) {
  const [copied, setCopied] = useState(false);
  const url = `https://${link}`;
  return (
    <section className="flex w-full flex-col rounded-xl border border-solid border-[#e9eaeb] bg-white lg:w-80 lg:shrink-0">
      <CardHeader title="Link Created">
        <span className="inline-flex items-center gap-1 rounded-full border border-solid border-[#abefc6] bg-[#ecfdf3] py-0.5 pl-1.5 pr-2 text-xs font-medium leading-[18px] text-[#067647]">
          <span aria-hidden className="size-1.5 rounded-full bg-[#17b26a]" />
          Active
        </span>
      </CardHeader>
      <div className="flex flex-col items-center gap-5 p-5">
        <div className="rounded-[5px] border-[0.6px] border-solid border-[#e9eaeb] bg-white p-4">
          <QrCode value={url} />
        </div>
        <div className="flex w-full flex-col gap-1.5">
          <span className="text-sm font-medium leading-5 text-[#414651]">Link</span>
          <Input size="md" className="!bg-white" readOnly value={link} aria-label="Link" onFocus={(e) => e.currentTarget.select()} />
          <span className="text-sm leading-5 text-[#535862]">
            Sent by email to {email} ·{" "}
            <a href={hrefFor("mail")} target="_blank" rel="noreferrer" className="font-medium text-[#1448b3] no-underline hover:underline">
              View email
            </a>
          </span>
        </div>
        <div className="flex w-full gap-3">
          <Button
            variant="secondary"
            size="sm"
            className="h-9 flex-1"
            onClick={() => {
              navigator.clipboard?.writeText(url).then(
                () => {
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1600);
                },
                () => undefined,
              );
            }}
          >
            {copied ? "Copied" : "Copy Link"}
          </Button>
          {/* Only after the link expires. */}
          <Button variant="secondary" size="sm" className="h-9 flex-1" disabled>
            Regenerate
          </Button>
        </div>
        <p className="m-0 w-full rounded-lg bg-[#fafafa] px-3 py-2 text-xs leading-5 text-[#717680]">
          Expires {expires}. Regenerate the link after it expires.
        </p>
      </div>
    </section>
  );
}

const newCode = () => Math.random().toString(36).slice(2, 6).toUpperCase();

export default function CreateLinkPage() {
  const [appType, setAppType] = useState<AppType>("rto");
  const [form, setForm] = useState<FormState>({
    seller: STAFF[0].name,
    project: "",
    floor: "",
    unit: "",
    parking: "",
    dressUp: "",
    leaseTerm: "",
    leaseRate: "",
    email: "",
  });
  const [attempted, setAttempted] = useState(false);
  const [created, setCreated] = useState<{ link: string; email: string; expires: string } | null>(null);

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
    if (form.leaseRate.trim() && !(parseRate(form.leaseRate) > 0)) e.leaseRate = "Enter the monthly rate in PHP";
    return e;
  }, [form]);
  const err = (key: FieldKey) => (attempted ? errors[key] : undefined);

  function generate() {
    setAttempted(true);
    if (Object.keys(errors).length > 0) return;
    const expires = new Date();
    expires.setDate(expires.getDate() + 30);
    const code = newCode();
    saveInvite({
      code,
      type: appType,
      seller: form.seller,
      email: form.email.trim(),
      project: form.project,
      floor: form.floor,
      unit: form.unit,
      parking: form.parking,
      dressUp: form.dressUp,
      leaseTerm: form.leaseTerm,
      leaseRate: parseRate(form.leaseRate),
      unitType: UNIT_TYPES[form.unit] ?? "",
      sentOn: toIsoDate(new Date()),
      expires: toIsoDate(expires),
    });
    sendMail({ kind: "invite", code, sentOn: toIsoDate(new Date()) });
    setCreated({
      link: inviteUrl(code),
      email: form.email.trim(),
      expires: expires.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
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
              <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
                <legend className="mb-1.5 p-0 text-sm font-medium leading-5 text-[#414651]">Application Type</legend>
                <div className="flex flex-col gap-3 md:flex-row">
                  {APP_TYPES.map((t) => (
                    <TypeTile key={t.key} type={t} selected={appType === t.key} onSelect={() => changeType(t.key)} />
                  ))}
                </div>
              </fieldset>

              <div aria-hidden className="h-px bg-[#e9eaeb]" />

              <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2 xl:grid-cols-3">
                <Field label={SELLER_LABEL[appType]} required hint="Defaults to you" error={err("seller")}>
                  <Select size="md" aria-label={SELLER_LABEL[appType]} options={staffOptions(appType)} value={form.seller} onChange={set("seller")} />
                </Field>
                <Field label="Client Email" required hint="The link is sent here" error={err("email")}>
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
                <Field label="Project" required error={err("project")}>
                  <Select size="md" aria-label="Project" options={PROJECTS} value={form.project} onChange={set("project")} />
                </Field>
                <Field label="Floor" required error={err("floor")}>
                  <Select size="md" aria-label="Floor" options={FLOORS} value={form.floor} onChange={set("floor")} />
                </Field>
                <Field
                  label="Unit"
                  required
                  hint={
                    form.unit && UNIT_TYPES[form.unit]
                      ? `Type of unit: ${UNIT_TYPES[form.unit]}`
                      : appType === "lease-non-dmci"
                        ? "Available enrolled units only"
                        : "Available DMCI owned units only"
                  }
                  error={err("unit")}
                >
                  <Select size="md" aria-label="Unit" options={unitOptions(appType)} value={form.unit} onChange={set("unit")} />
                </Field>
                <Field label="Parking Slot No.">
                  <Select size="md" aria-label="Parking Slot No." options={PARKING} value={form.parking} onChange={set("parking")} />
                </Field>
                <Field label="Unit Dress-up" required error={err("dressUp")}>
                  <Select size="md" aria-label="Unit Dress-up" options={DRESS_UP} value={form.dressUp} onChange={set("dressUp")} />
                </Field>
                <Field label="Lease Term" required hint={appType === "rto" ? "From the RTO term list" : "From the leasing term list"} error={err("leaseTerm")}>
                  <Select size="md" aria-label="Lease Term" options={LEASE_TERMS} value={form.leaseTerm} onChange={set("leaseTerm")} />
                </Field>
                <Field label="Lease Rate (PHP / month)" required hint="Reservation (advance rental) is 1 month" error={err("leaseRate")}>
                  <Input
                    size="md"
                    className="[&_.input-field]:!bg-white"
                    inputMode="decimal"
                    aria-label="Lease Rate (PHP per month)"
                    placeholder="25,000"
                    value={form.leaseRate}
                    onChange={(e) => set("leaseRate")(e.target.value)}
                  />
                </Field>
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
              <Button variant="primary" size="sm" className="h-9" onClick={generate}>
                Generate and Send
              </Button>
            </div>
          </section>

          {created && <LinkCreatedCard key={created.link} {...created} />}
        </div>
      </div>
    </AdminLayout>
  );
}
