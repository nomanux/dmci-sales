import { useMemo, useState, type ReactNode } from "react";
import Layout from "./Layout";
import Button from "./Button";
import Select from "./Select";
import Input from "./Input";
import DatePicker from "./DatePicker";
import { CheckCircleIcon, ChevronLeftIcon, XIcon } from "./icons";
import { useNavigation } from "./NavigationContext";
import InviteSidebar from "./InviteSidebar";
import InviteLinkCard from "./InviteLinkCard";
import { INVITES, saveInvite, updateInviteDetails, type Invite, type InviteType } from "./invitesData";

/**
 * CreateInvitePage — "Create Client Invite", opened from Create Invite on
 * RTO & Leasing › Client Invites. Same form as MyDMCI admin's Create
 * Application Link (mydmci/src/admin/CreateLinkPage.tsx), laid out for the
 * seller portal.
 * Figma: DMCI-SID-Portal "Seller Portal_RTO & Leasing_Placeholder" 163746:139249,
 * filled 163984:146678, sent modal 163777:103776.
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
const FLOORS = opts(["5F", "8F", "12F", "18F", "22F"]);
const DMCI_UNITS = opts(["Unit 1204 · 1 Bedroom", "Unit 1205 · 2 Bedroom", "Unit 1801 · Studio"]);
const ENROLLED_UNITS = opts(["Unit 0912 · Studio", "Unit 1520 · 2 Bedroom"]);
const PARKING = opts(["P-105", "P-114", "P-231"]);
const DRESS_UP = opts(["Bare", "Semi-furnished", "Fully furnished"]);
const LEASE_TERMS = opts(["12 months", "24 months", "36 months", "60 months"]);
const PAYMENT_TERMS = opts(["Monthly"]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldKey = "project" | "floor" | "unit" | "parking" | "dressUp" | "leaseTerm" | "paymentTerms" | "startDate" | "email";
type FormState = Record<FieldKey, string>;
const REQUIRED: FieldKey[] = ["project", "floor", "unit", "startDate", "email"];
const EMPTY: FormState = { project: "", floor: "", unit: "", parking: "", dressUp: "", leaseTerm: "", paymentTerms: "", startDate: "", email: "" };

const APP_TYPE_FOR: Record<InviteType, AppType> = { RTO: "rto", "Leasing: DMCI owned": "lease-dmci", "Leasing: non-DMCI owned": "lease-non-dmci" };
const INVITE_TYPE_FOR: Record<AppType, InviteType> = { rto: "RTO", "lease-dmci": "Leasing: DMCI owned", "lease-non-dmci": "Leasing: non-DMCI owned" };

/** Edit Invite: the form starts from the invite's saved values. */
function formFrom(invite: Invite): FormState {
  const [m, d, y] = invite.startDate.split("/");
  return {
    project: invite.project,
    floor: invite.floor,
    unit: invite.unit,
    parking: invite.parking,
    dressUp: invite.dressUp,
    leaseTerm: invite.leaseTerm,
    paymentTerms: invite.paymentTerms,
    startDate: y && m && d ? `${y}-${m}-${d}` : "",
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

export default function CreateInvitePage() {
  const { route, navigate } = useNavigation();
  // Opened with an invite ID from Invite Details' "Edit Invite".
  const editing = INVITES.find((i) => i.id === route.itemId);
  const editingExpired = editing?.status === "Expired";
  const [appType, setAppType] = useState<AppType>(editing ? APP_TYPE_FOR[editing.type] : "rto");
  const [form, setForm] = useState<FormState>(editing ? formFrom(editing) : EMPTY);
  const [attempted, setAttempted] = useState(false);
  // The invite just generated (or updated); its QR code shows in the sent popup.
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

  function generate() {
    setAttempted(true);
    if (Object.keys(errors).length > 0) return;
    const [y, m, d] = form.startDate.split("-");
    const details = {
      email: form.email.trim(),
      type: INVITE_TYPE_FOR[appType],
      unit: form.unit,
      leaseRate: editing?.leaseRate ?? "PHP 25,000",
      project: form.project,
      floor: form.floor,
      parking: form.parking || "None",
      dressUp: form.dressUp || "Bare",
      leaseTerm: form.leaseTerm || "12 months",
      paymentTerms: form.paymentTerms || "Monthly",
      startDate: `${m}/${d}/${y}`,
    };
    // An expired invite is edited first and resent from Invite Details (Regenerate and Resend).
    if (editingExpired) {
      updateInviteDetails(editing.id, details);
      navigate({ screen: "invite-details", itemId: editing.id });
      return;
    }
    setSent(saveInvite({ id: editing?.id, ...details }));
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
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto px-5 py-3">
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

          {/* Editing: no sidebar, the form takes the full width. */}
          <div className={`grid grid-cols-1 items-start gap-5 ${editing ? "" : "lg:grid-cols-[minmax(0,1fr)_320px]"}`}>
            {/* Form */}
            <section className="card overflow-hidden">
              <h2 className="border-b border-gray-200 px-5 py-3 text-base font-semibold text-gray-900">Invitation Details</h2>
              <div className="flex flex-col gap-4 px-5 py-4">
                <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
                  <legend className="mb-1.5 p-0 text-sm font-medium text-gray-700">Application Type</legend>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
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

                <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-3">
                  <Field label="Project" required error={err("project")}>
                    <Select size="md" aria-label="Project" placeholder="Select one" options={withValue(PROJECTS, form.project)} value={form.project} onChange={set("project")} />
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
                  <Field label="Unit Dress-up">
                    <Select size="md" aria-label="Unit Dress-up" placeholder="Select one" options={withValue(DRESS_UP, form.dressUp)} value={form.dressUp} onChange={set("dressUp")} />
                  </Field>
                  <Field label="Lease Term" hint={appType === "rto" ? "From the RTO term list" : "From the leasing term list"}>
                    <Select size="md" aria-label="Lease Term" placeholder="Select one" options={LEASE_TERMS} value={form.leaseTerm} onChange={set("leaseTerm")} />
                  </Field>
                  <Field label="Payment Terms" hint="Monthly only MVP">
                    <Select size="md" aria-label="Payment Terms" placeholder="Select one" options={PAYMENT_TERMS} value={form.paymentTerms} onChange={set("paymentTerms")} />
                  </Field>
                  <Field label="Lease Start Date" required error={err("startDate")}>
                    <DatePicker size="md" aria-label="Lease Start Date" placeholder="MM/DD/YYYY" value={form.startDate} onChange={set("startDate")} />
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

            {/* Read-only rates and the link rules, only when creating. */}
            {!editing && <InviteSidebar />}
          </div>
        </div>

        {/* Actions stay at the bottom while the form scrolls. */}
        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-200 bg-white px-5 py-3">
          {attempted && Object.keys(errors).length > 0 && (
            <span role="alert" className="mr-auto text-sm text-error-600">
              Fill in the fields marked in red.
            </span>
          )}
          <Button variant="secondary" size="md" className="min-w-[160px]" onClick={backToList}>
            Cancel
          </Button>
          <Button variant="primary" size="md" className="min-w-[160px]" onClick={generate}>
            {editingExpired ? "Save Changes" : editing ? "Save and Resend" : "Generate and Send"}
          </Button>
        </div>
      </div>

      {sent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 p-6 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invite-sent-title"
          onClick={backToList}
        >
          <div className="relative flex max-h-[90vh] w-full max-w-[400px] flex-col items-center gap-5 overflow-y-auto rounded-xl bg-white p-6 text-center shadow-xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              aria-label="Close"
              onClick={backToList}
              className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-gray-400 hover:bg-gray-50"
            >
              <XIcon className="h-5 w-5" />
            </button>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircleIcon className="h-6 w-6" />
            </span>
            <div className="flex flex-col gap-1">
              <h2 id="invite-sent-title" className="text-lg font-semibold text-gray-900">
                {editing ? "Invitation Updated" : "Invitation Sent Successfully"}
              </h2>
              <p className="text-sm text-gray-600">
                {editing ? "The updated invitation has been sent to the client email." : "The invitation has been successfully sent to the client email."}
              </p>
            </div>
            {/* The link and QR code, also kept on Invite Details for later. */}
            <div className="w-full text-left">
              <InviteLinkCard invite={sent} bare />
            </div>
            <div className="flex w-full gap-3">
              <Button variant="secondary" size="md" className="flex-1" onClick={backToList}>
                Close
              </Button>
              <Button variant="primary" size="md" className="flex-1" onClick={() => navigate({ screen: "invite-details", itemId: sent.id })}>
                View Invite Details
              </Button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
