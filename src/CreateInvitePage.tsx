import { useMemo, useState, type ReactNode } from "react";
import Layout from "./Layout";
import Button from "./Button";
import Select from "./Select";
import Input from "./Input";
import QrCode from "./QrCode";
import { CheckCircleIcon, CheckIcon, ChevronLeftIcon, CopyIcon, XIcon } from "./icons";
import { useNavigation } from "./NavigationContext";
import { MAIL_PAGE_URL } from "./InviteLinkCard";
import { expiryFromNow, formatStamp, INVITES, nextInviteId, saveInvite, TYPE_PARTS, updateInviteDetails, type Invite, type InviteType } from "./invitesData";

/**
 * CreateInvitePage — "Create Client Invite", opened from Create Invite on
 * RTO & Leasing › Client Invites. Same form as MyDMCI admin's Create
 * Application Link (mydmci/src/admin/CreateLinkPage.tsx), laid out for the
 * seller portal.
 * Figma: DMCI-SID-Portal "Seller Portal_RTO & Leasing_Placeholder" 163746:139249,
 * filled 163984:146678, sent modal 163777:103776.
 *
 * Review Invite opens one "Review and send" popup (Send to, link and QR code,
 * details), the same as MyDMCI admin. Confirm and Send closes it and shows a
 * success banner (new invite) or opens Invite Details (edited invite).
 */

type AppType = "rto" | "lease-dmci" | "lease-non-dmci";

const APP_TYPES: { key: AppType; title: string; sub: string; hidden?: boolean }[] = [
  { key: "rto", title: "Rent-To-Own", sub: "DMCI owned" },
  { key: "lease-dmci", title: "Regular Leasing", sub: "DMCI owned" },
  // Hidden for now; set hidden to false to offer it again.
  { key: "lease-non-dmci", title: "Regular Leasing", sub: "non-DMCI owned (enrolled)", hidden: true },
];

// Sample options until the form is wired to D365.
const opts = (values: string[]) => values.map((v) => ({ value: v, label: v }));
const PROJECTS = opts(["Tower A Residences", "Allegra Garden Place", "Alder Residences", "Satori Residences"]);
const BUILDINGS = opts(["AGP-00A", "AGP-00B", "AGP-00C"]);
const FLOORS = opts(["5F", "8F", "12F", "18F", "22F"]);
const DMCI_UNITS = opts(["Unit 1204 · 1 Bedroom", "Unit 1205 · 2 Bedroom", "Unit 1801 · Studio"]);
const ENROLLED_UNITS = opts(["Unit 0912 · Studio", "Unit 1520 · 2 Bedroom"]);
const PARKING = opts(["P-105", "P-114", "P-231"]);
const DRESS_UP = opts(["Bare", "Semi-furnished", "Fully furnished"]);
const LEASE_TERMS = opts(["12 months", "24 months", "36 months", "60 months"]);
/** Monthly rates (PHP) from the D365 rate list. */
const LEASE_RATES = opts(["PHP 25,000", "PHP 30,000", "PHP 35,000", "PHP 40,000", "PHP 45,000"]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldKey = "project" | "building" | "floor" | "unit" | "parking" | "dressUp" | "leaseTerm" | "leaseRate" | "email";
type FormState = Record<FieldKey, string>;
/**
 * Fields and order from the updated design, three per row:
 * Project, Building, Floor / Unit, Parking Slot, Unit Dress-up / Lease Term, Lease Rate, Client Email.
 * Payment Terms is not asked (Monthly in the MVP); no lease start date (it comes with the D365 lease contract).
 */
const REQUIRED: FieldKey[] = ["project", "building", "floor", "unit", "dressUp", "leaseTerm", "leaseRate", "email"];
const EMPTY: FormState = { project: "", building: "", floor: "", unit: "", parking: "", dressUp: "", leaseTerm: "", leaseRate: "", email: "" };

const APP_TYPE_FOR: Record<InviteType, AppType> = { RTO: "rto", "Leasing: DMCI owned": "lease-dmci", "Leasing: non-DMCI owned": "lease-non-dmci" };
const INVITE_TYPE_FOR: Record<AppType, InviteType> = { rto: "RTO", "lease-dmci": "Leasing: DMCI owned", "lease-non-dmci": "Leasing: non-DMCI owned" };

/** Edit Invite: the form starts from the invite's saved values. */
function formFrom(invite: Invite): FormState {
  return {
    project: invite.project,
    building: invite.building ?? "",
    floor: invite.floor,
    unit: invite.unit,
    parking: invite.parking === "None" ? "" : invite.parking,
    dressUp: invite.dressUp,
    leaseTerm: invite.leaseTerm,
    leaseRate: invite.leaseRate,
    email: invite.email,
  };
}

/** Keeps an edited invite's saved value selectable even if it isn't in the sample list. */
const withValue = (options: { value: string; label: string }[], value: string) =>
  value && !options.some((o) => o.value === value) ? [{ value, label: value }, ...options] : options;

const INVALID = "[&_.select-trigger]:!border-error-500 [&_.input-field]:!border-error-500 [&_.date-picker-trigger]:!border-error-500";

function Field({ label, required, hint, error, children }: { label: string; required?: boolean; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${error ? INVALID : ""}`}>
      <span className="text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-primary-600"> *</span>}
      </span>
      {children}
      {error ? <span className="text-xs text-error-600">{error}</span> : hint && <span className="text-xs text-gray-600">{hint}</span>}
    </div>
  );
}

type Details = Omit<Invite, "id" | "sent" | "expires" | "status">;

/**
 * One popup for the whole send step: Send to, the link and QR code (copy icon)
 * and the details together. Flat, no nested cards.
 */
function ReviewDialog({ details, link, resend, onBack, onConfirm }: { details: Details; link: string; resend: boolean; onBack: () => void; onConfirm: () => void }) {
  const [copied, setCopied] = useState(false);
  const url = `https://${link}`;
  const [typeTitle, typeSub] = TYPE_PARTS[details.type];
  const rows: [string, string, boolean?][] = [
    ["Application Type", `${typeTitle} · ${typeSub}`, true],
    ["Project", details.project],
    ["Building", details.building ?? ""],
    ["Floor", details.floor],
    ["Unit", details.unit],
    ["Parking Slot", details.parking],
    ["Unit Dress-up", details.dressUp],
    ["Lease Term", details.leaseTerm],
    ["Lease Rate", `${details.leaseRate} / month`],
  ];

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-send-title"
      onClick={onBack}
    >
      <div className="relative flex max-h-[90vh] w-full max-w-[480px] flex-col overflow-hidden rounded-xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 border-b border-gray-200 px-6 py-4">
          <div className="flex flex-col gap-1">
            <h2 id="review-send-title" className="text-lg font-semibold text-gray-900">
              {resend ? "Review and resend" : "Review and send"}
            </h2>
            <p className="text-sm text-gray-600">The client gets this link with these details and cannot change them.</p>
          </div>
          <button type="button" aria-label="Close" onClick={onBack} className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-gray-400 hover:bg-gray-50">
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col gap-4 overflow-y-auto px-6 py-4">
          {/* QR on the left; recipient and link on the right. */}
          <div className="flex items-center gap-4">
            <div className="shrink-0 rounded-lg bg-gray-100 p-2">
              <div className="rounded bg-white p-1.5">
                <QrCode value={url} size={72} />
              </div>
            </div>
            <dl className="flex min-w-0 flex-1 flex-col gap-2.5">
              <div className="flex min-w-0 flex-col">
                <dt className="text-xs text-gray-500">Send to</dt>
                <dd className="break-all text-sm font-semibold text-gray-900">{details.email}</dd>
              </div>
              <div className="flex min-w-0 flex-col">
                <dt className="text-xs text-gray-500">Link</dt>
                <dd className="flex min-w-0 items-center gap-1.5">
                  <span title={link} className="truncate text-[13px] font-medium text-primary-600">{link}</span>
                  <button
                    type="button"
                    aria-label={copied ? "Link copied" : "Copy link"}
                    title={copied ? "Copied" : "Copy link"}
                    onClick={copy}
                    className={`flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md border ${
                      copied ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {copied ? <CheckIcon className="h-3.5 w-3.5" /> : <CopyIcon className="h-3.5 w-3.5" />}
                  </button>
                </dd>
              </div>
              <div className="flex min-w-0 flex-col">
                <dt className="text-xs text-gray-500">Expires</dt>
                <dd className="text-sm text-gray-700">
                  {formatStamp(expiryFromNow())} <span className="text-gray-500">· 1 day after sending</span>
                </dd>
              </div>
            </dl>
          </div>

          {/* Details: two columns, label over value, separated by a rule instead of a card. */}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-gray-200 pt-4">
            {rows.map(([k, v, wide]) => (
              <div key={k} className={`flex min-w-0 flex-col ${wide ? "col-span-2" : ""}`}>
                <dt className="text-xs text-gray-500">{k}</dt>
                <dd className="text-sm font-medium text-gray-900">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex gap-3 border-t border-gray-200 px-6 py-4">
          <Button variant="secondary" size="md" className="flex-1" onClick={onBack}>
            Back to Edit
          </Button>
          <Button variant="primary" size="md" className="flex-1" onClick={onConfirm}>
            {resend ? "Confirm and Resend" : "Confirm and Send"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function CreateInvitePage() {
  const { route, navigate } = useNavigation();
  // Opened with an invite ID from Invite Details' "Edit Invite".
  const editing = INVITES.find((i) => i.id === route.itemId);
  const editingExpired = editing?.status === "Expired";
  const [appType, setAppType] = useState<AppType>(editing ? APP_TYPE_FOR[editing.type] : "rto");
  const [form, setForm] = useState<FormState>(editing ? formFrom(editing) : EMPTY);
  const [attempted, setAttempted] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  // The invite just sent, for the success banner.
  const [sent, setSent] = useState<Invite | null>(null);
  const backToList = () => navigate({ screen: "client-invites" });
  const set = (key: FieldKey) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const errors = useMemo(() => {
    const e: Partial<Record<FieldKey, string>> = {};
    for (const key of REQUIRED) if (!form[key].trim()) e[key] = "Required";
    if (form.email.trim() && !EMAIL_RE.test(form.email.trim())) e.email = "Enter a valid email";
    return e;
  }, [form]);
  const err = (key: FieldKey) => (attempted ? errors[key] : undefined);

  const details: Details = {
      email: form.email.trim(),
      type: INVITE_TYPE_FOR[appType],
      unit: form.unit,
      leaseRate: form.leaseRate,
      project: form.project,
      building: form.building,
      floor: form.floor,
      parking: form.parking || "None",
      dressUp: form.dressUp,
      leaseTerm: form.leaseTerm,
      // Not asked on the form (Monthly in the MVP); an edited invite keeps what it had.
      paymentTerms: editing?.paymentTerms || "Monthly",
      // Not asked on the form (hidden); an edited invite keeps whatever it had.
      startDate: editing?.startDate ?? "",
    };

  /** Main button: check the fields, then review (or save, for an expired invite). */
  function submit() {
    setAttempted(true);
    if (Object.keys(errors).length > 0) return;
    // An expired invite is edited first and resent from Invite Details (Regenerate and Resend).
    if (editingExpired) {
      updateInviteDetails(editing.id, details);
      navigate({ screen: "invite-details", itemId: editing.id });
      return;
    }
    setReviewing(true);
  }

  /** Confirm and Send: save and send, close the popup. */
  function confirmSend() {
    const invite = saveInvite({ id: editing?.id, ...details });
    setReviewing(false);
    if (editing) {
      navigate({ screen: "invite-details", itemId: invite.id });
      return;
    }
    setSent(invite);
    setAttempted(false);
    setForm(EMPTY);
    setAppType("rto");
  }

  return (
    <Layout
      active="rto-leasing"
      activeSubItem="Client Invites"
      breadcrumb={[
        { label: "Dashboard", onClick: () => navigate({ screen: "dashboard" }) },
        { label: "RTO & Leasing" },
        { label: "Client Invites", onClick: backToList },
      ]}
      orgBadge
    >
      <div className="flex h-full w-full flex-col">
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto px-3 md:px-5 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Back to Client Invites"
              onClick={backToList}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </button>
            <h1 className="text-lg font-semibold text-gray-900">{editing ? "Edit Client Invite" : "Create Client Invite"}</h1>
          </div>

          {sent && (
            <div role="status" className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
              <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-600" />
              <p className="flex-1 text-sm text-emerald-700">
                <span className="font-semibold">Invitation sent</span> to {sent.email}.{" "}
                <button
                  type="button"
                  onClick={() => navigate({ screen: "invite-details", itemId: sent.id })}
                  className="cursor-pointer font-medium text-primary-600 hover:underline"
                >
                  View invite details
                </button>
                <span className="text-emerald-700"> · </span>
                {/* Demo only: opens the dummy mailbox. Remove once real email is wired in. */}
                <a href={MAIL_PAGE_URL} target="_blank" rel="noreferrer" className="font-medium text-primary-600 hover:underline">
                  View email (demo)
                </a>
              </p>
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => setSent(null)}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-gray-400 hover:bg-emerald-100"
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>
          )}

          {/* Editing: no sidebar, the form takes the full width. */}
          <div className="grid grid-cols-1 items-start gap-5">
            {/* Form */}
            {/* No overflow-hidden: it clipped the dropdown lists of the bottom row. */}
            <section className="card">
              <h2 className="border-b border-gray-200 px-3 md:px-5 py-3 text-base font-semibold text-gray-900">Invitation Details</h2>
              <div className="flex flex-col gap-4 px-3 md:px-5 py-4">
                <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
                  <legend className="mb-1.5 p-0 text-sm font-medium text-gray-700">Application Type</legend>
                  {/* The visible type cards share the row equally (two for now). */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {APP_TYPES.filter((t) => !t.hidden).map((t) => {
                      const on = appType === t.key;
                      return (
                        <label
                          key={t.key}
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary-100 ${
                            on ? "border-primary-500 bg-[#eef4ff]" : "border-gray-200 bg-white hover:border-gray-300"
                          }`}
                        >
                          <input
                            type="radio"
                            name="invite-type"
                            checked={on}
                            onChange={() => {
                              setAppType(t.key);
                              set("unit")("");
                            }}
                            className="sr-only"
                          />
                          <span
                            aria-hidden
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${on ? "bg-primary-600" : "border border-gray-300 bg-white"}`}
                          >
                            {on && <span className="h-2 w-2 rounded-full bg-white" />}
                          </span>
                          <span className="flex flex-col gap-1">
                            <span className={`text-base ${on ? "font-semibold text-gray-900" : "text-gray-700"}`}>{t.title}</span>
                            <span className="text-xs text-gray-500">{t.sub}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2 lg:grid-cols-3">
                  <Field label="Project" required error={err("project")}>
                    <Select size="md" aria-label="Project" placeholder="Select one" options={withValue(PROJECTS, form.project)} value={form.project} onChange={set("project")} />
                  </Field>
                  <Field label="Building" required error={err("building")}>
                    <Select size="md" aria-label="Building" placeholder="Select one" options={withValue(BUILDINGS, form.building)} value={form.building} onChange={set("building")} />
                  </Field>
                  <Field label="Floor" required error={err("floor")}>
                    <Select size="md" aria-label="Floor" placeholder="Select one" options={withValue(FLOORS, form.floor)} value={form.floor} onChange={set("floor")} />
                  </Field>
                  <Field label="Unit" required hint="Units flagged for lease only" error={err("unit")}>
                    <Select
                      size="md"
                      aria-label="Unit"
                      placeholder="Select one"
                      options={withValue(appType === "lease-non-dmci" ? ENROLLED_UNITS : DMCI_UNITS, form.unit)}
                      value={form.unit}
                      onChange={set("unit")}
                    />
                  </Field>
                  <Field label="Parking Slot (Optional)">
                    <Select size="md" aria-label="Parking Slot" placeholder="Select one" options={withValue(PARKING, form.parking)} value={form.parking} onChange={set("parking")} />
                  </Field>
                  <Field label="Unit Dress-up" required error={err("dressUp")}>
                    <Select size="md" aria-label="Unit Dress-up" placeholder="Select one" options={withValue(DRESS_UP, form.dressUp)} value={form.dressUp} onChange={set("dressUp")} />
                  </Field>
                  <Field label="Lease Term" required hint={appType === "rto" ? "From the RTO term list" : "From the leasing term list"} error={err("leaseTerm")}>
                    <Select size="md" aria-label="Lease Term" placeholder="Select one" options={withValue(LEASE_TERMS, form.leaseTerm)} value={form.leaseTerm} onChange={set("leaseTerm")} />
                  </Field>
                  <Field label="Lease Rate" required error={err("leaseRate")}>
                    <Select size="md" aria-label="Lease Rate" placeholder="Select one" options={withValue(LEASE_RATES, form.leaseRate)} value={form.leaseRate} onChange={set("leaseRate")} />
                  </Field>
                  <Field label="Client Email" required error={err("email")}>
                    <Input
                      size="md"
                      type="email"
                      inputMode="email"
                      className="!bg-white"
                      aria-label="Client Email"
                      placeholder="client@example.com"
                      value={form.email}
                      onChange={(e) => set("email")(e.target.value)}
                    />
                  </Field>
                </div>
              </div>
            </section>

          </div>
        </div>

        {/* Actions stay at the bottom while the form scrolls. */}
        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-200 bg-white px-3 md:px-5 py-3">
          {attempted && Object.keys(errors).length > 0 && (
            <span role="alert" className="mr-auto text-sm text-error-600">
              Fill in the fields marked in red.
            </span>
          )}
          <Button variant="secondary" size="md" className="min-w-[160px]" onClick={backToList}>
            Cancel
          </Button>
          <Button variant="primary" size="md" className="min-w-[160px]" onClick={submit}>
            {editingExpired ? "Save Changes" : "Review Invite"}
          </Button>
        </div>
      </div>

      {reviewing && (
        <ReviewDialog
          details={details}
          link={`mydmcihomes.com/apply/${editing?.id ?? nextInviteId()}`}
          resend={!!editing}
          onBack={() => setReviewing(false)}
          onConfirm={confirmSend}
        />
      )}
    </Layout>
  );
}
