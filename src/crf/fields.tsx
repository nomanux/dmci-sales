import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Input from "../Input";
import SelectV3 from "../SelectV3";
import DatePicker from "../DatePicker";
import Checkbox from "../Checkbox";
import { ChevronDownIcon, PlusIcon, XIcon } from "../icons";
import plusIcon from "../reservation/assets/icons/plus-brand-dark.svg";

/** Shared form pieces for the CRF steps (Figma DMCI-CRF-RA, Page 14, CRF flow 175307:197588). */

export type Option = { value: string; label: string };

export const opts = (...labels: string[]): Option[] => labels.map((l) => ({ value: l, label: l }));

export const PREFIXES = opts("Mr", "Mrs", "Ms", "Dr", "Atty", "Engr");
export const SUFFIXES = opts("Jr.", "Sr.", "II", "III", "IV");
export const GENDERS = opts("Male", "Female", "Prefer not to say");
export const CIVIL_STATUSES = opts("Single", "Married", "Widowed", "Separated", "Annulled");
export const NATIONALITIES = opts("Filipino", "American", "Chinese", "Japanese", "Korean", "Indian", "Other");
export const COUNTRIES = opts("Philippines", "United States", "Canada", "Japan", "Singapore", "United Arab Emirates", "Other");
export const DIAL_CODES = [
  { value: "+63", label: "PH +63" },
  { value: "+1", label: "US +1" },
  { value: "+65", label: "SG +65" },
  { value: "+81", label: "JP +81" },
  { value: "+971", label: "AE +971" },
];

/** Heading of a block inside a step, e.g. "Personal Information *". */
export function SectionTitle({ children, required = false, action }: { children: ReactNode; required?: boolean; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="m-0 text-lg font-semibold leading-7 text-brand-500">
        {children}
        {required && <span> *</span>}
      </h2>
      {action}
    </div>
  );
}

/** Label above a field; required fields get a brand asterisk. */
export function Field({
  label,
  required = false,
  children,
  className = "",
  hint,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
  hint?: ReactNode;
}) {
  return (
    <label className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <span className="text-sm font-medium leading-5 text-gray-700">
        {label}
        {required && <span className="text-brand-400"> *</span>}
      </span>
      {children}
      {hint}
    </label>
  );
}

export function TextField({
  label,
  required,
  value,
  onChange,
  placeholder,
  disabled,
  type = "text",
  className,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
  type?: string;
  className?: string;
}) {
  return (
    <Field label={label} required={required} className={className}>
      <Input size="md" type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} disabled={disabled} clearable={false} />
    </Field>
  );
}

export function SelectField({
  label,
  required,
  value,
  onChange,
  options,
  placeholder = "Select one",
  disabled,
  className,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (v: string) => void;
  options: Option[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <Field label={label} required={required} className={className}>
      <SelectV3 size="md" options={options} value={value} onChange={onChange} placeholder={placeholder} disabled={disabled} aria-label={label} />
    </Field>
  );
}

export function DateField({
  label,
  required,
  value,
  onChange,
  disabled,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <Field label={label} required={required}>
      <DatePicker size="md" value={value} onChange={onChange} placeholder="MM/DD/YYYY" disabled={disabled} aria-label={label} />
    </Field>
  );
}

/** Dial code + number, e.g. Mobile and Landline. */
export function PhoneField({
  label,
  required,
  code,
  number,
  onCode,
  onNumber,
}: {
  label: string;
  required?: boolean;
  code: string;
  number: string;
  onCode: (v: string) => void;
  onNumber: (v: string) => void;
}) {
  return (
    <Field label={label} required={required}>
      <div className="flex gap-2">
        <SelectV3 size="md" options={DIAL_CODES} value={code} onChange={onCode} className="w-[104px] shrink-0" aria-label={`${label} country code`} />
        <Input size="md" type="tel" inputMode="tel" value={number} onChange={(e) => onNumber(e.target.value)} placeholder="000 000 0000" clearable={false} className="min-w-0 flex-1" />
      </div>
    </Field>
  );
}

export function CheckRow({
  checked,
  onChange,
  children,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-2 text-sm leading-5 text-gray-700">
      <Checkbox id={id} checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="mt-0.5" />
      <span>{children}</span>
    </label>
  );
}

/** Three columns on desktop, one on phones. */
export function Grid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-3">{children}</div>;
}

/* ---------- Person (name, birth date) ---------- */

export type Person = {
  prefix: string;
  firstName: string;
  middleName: string;
  noMiddleName: boolean;
  lastName: string;
  suffix: string;
  birthDate: string;
  nationality: string;
};

export const emptyPerson = (): Person => ({
  prefix: "",
  firstName: "",
  middleName: "",
  noMiddleName: false,
  lastName: "",
  suffix: "",
  birthDate: "",
  nationality: "",
});

export const fullName = (p: Pick<Person, "firstName" | "middleName" | "lastName" | "suffix" | "noMiddleName">) =>
  [p.firstName, p.noMiddleName ? "" : p.middleName, p.lastName, p.suffix].filter(Boolean).join(" ");

/** Prefix / First / Middle (+ No Middle Name) / Last / Suffix, then any extra fields. */
export function NameFields<T extends Person>({
  value,
  onChange,
  disabled = false,
  breakAfterSuffix = false,
  children,
}: {
  value: T;
  onChange: (next: T) => void;
  disabled?: boolean;
  /** Start the extra fields on a new row (Figma's personal information layout). */
  breakAfterSuffix?: boolean;
  children?: ReactNode;
}) {
  const set = <K extends keyof T>(k: K, v: T[K]) => onChange({ ...value, [k]: v });
  return (
    <Grid>
      <SelectField label="Prefix" required options={PREFIXES} value={value.prefix} onChange={(v) => set("prefix", v)} disabled={disabled} />
      <TextField label="First Name" required value={value.firstName} onChange={(v) => set("firstName", v)} placeholder="Enter first name" disabled={disabled} />
      <div className="flex flex-col gap-1.5">
        <TextField
          label="Middle Name"
          required={!value.noMiddleName}
          value={value.noMiddleName ? "" : value.middleName}
          onChange={(v) => set("middleName", v)}
          placeholder="Enter middle name"
          disabled={disabled || value.noMiddleName}
        />
        <CheckRow checked={value.noMiddleName} onChange={(v) => set("noMiddleName", v)} disabled={disabled}>
          No Middle Name
        </CheckRow>
      </div>
      <TextField label="Last Name" required value={value.lastName} onChange={(v) => set("lastName", v)} placeholder="Enter last name" disabled={disabled} />
      <SelectField label="Suffix" options={SUFFIXES} value={value.suffix} onChange={(v) => set("suffix", v)} disabled={disabled} />
      {breakAfterSuffix && <div className="hidden md:block" />}
      {children}
    </Grid>
  );
}

/* ---------- ID upload ---------- */

export type IdImage = { name: string; preview: string } | null;

const MAX_BYTES = 5 * 1024 * 1024;

/** Dashed drop zone for an ID photo (JPEG, JPG or PNG, max 5 MB); shows the photo once added. */
export function IdDropzone({ title, value, onChange }: { title: string; value: IdImage; onChange: (v: IdImage) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  const take = (file: File | undefined) => {
    if (!file) return;
    if (!/^image\/(jpe?g|png)$/.test(file.type)) return setError("Use a JPEG, JPG or PNG file.");
    if (file.size > MAX_BYTES) return setError("The file is over 5 MB.");
    setError(null);
    const reader = new FileReader();
    reader.onload = () => onChange({ name: file.name, preview: String(reader.result) });
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-gray-50 p-4">
      <p className="m-0 text-sm font-semibold leading-5 text-gray-900">{title}</p>
      {value ? (
        <div className="flex items-center gap-4 rounded-xl border border-solid border-gray-200 bg-white p-3">
          <img src={value.preview} alt={title} className="h-20 w-32 rounded-md object-cover" />
          <span className="min-w-0 flex-1 truncate text-sm text-gray-700">{value.name}</span>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="cursor-pointer rounded-lg border-0 bg-transparent px-3 py-2 text-sm font-semibold text-error-600 hover:bg-error-50"
          >
            Remove
          </button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
          onDragOver={(e) => (e.preventDefault(), setOver(true))}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            take(e.dataTransfer.files[0]);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center ${
            over ? "border-brand-400 bg-brand-25" : "border-[#a4bcf3] bg-[#f0f5ff]"
          }`}
        >
          <span className="grid size-8 place-items-center rounded-full bg-[#d4e1fc]">
            <img src={plusIcon} alt="" width={16} height={16} className="block size-4" />
          </span>
          <span className="text-base font-semibold leading-6 text-gray-900">Drag and drop your ID here</span>
          <span className="text-sm leading-5 text-gray-600">
            Or <span className="font-medium text-brand-500 underline">browse files</span> from your computer
          </span>
          <span className="pt-2 text-sm leading-5 text-gray-700">JPEG, JPG or PNG • Max 5 MB</span>
        </div>
      )}
      {error && <p className="m-0 text-sm text-error-600">{error}</p>}
      <input ref={inputRef} type="file" accept="image/jpeg,image/png" hidden onChange={(e) => (take(e.target.files?.[0]), (e.target.value = ""))} />
    </div>
  );
}

/* ---------- Collapsible tinted header, e.g. "Spouse information" ---------- */

export function Collapsible({
  title,
  children,
  defaultOpen = true,
  actions,
  variant = "tint",
}: {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  actions?: ReactNode;
  variant?: "tint" | "plain";
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="flex flex-col gap-4">
      <div
        className={`flex items-center justify-between gap-3 rounded-lg px-4 py-2 ${variant === "tint" ? "bg-[#f0f5ff]" : "border-0 border-b border-solid border-gray-200 px-0 pb-3"}`}
      >
        <span className="text-sm font-semibold leading-5 text-brand-500">{title}</span>
        <div className="flex items-center gap-2">
          {actions}
          <button
            type="button"
            aria-label={open ? "Collapse" : "Expand"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="grid size-7 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-brand-500 hover:bg-white/70"
          >
            <ChevronDownIcon className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>
      {open && children}
    </div>
  );
}

/* ---------- Up-to-N tag picker for Location / Property ---------- */

export function TagPicker({
  label,
  options,
  value,
  onChange,
  max = 3,
  placeholder,
}: {
  label: string;
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  max?: number;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", down);
    return () => document.removeEventListener("mousedown", down);
  }, [open]);
  const full = value.length >= max;
  const toggle = (o: string) => onChange(value.includes(o) ? value.filter((v) => v !== o) : full ? value : [...value, o]);

  return (
    <div ref={ref} className="relative flex min-w-0 flex-col gap-1.5">
      <span className="text-sm font-medium leading-5 text-gray-700">
        {label} (up to {max})
      </span>
      <div
        role="button"
        tabIndex={0}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setOpen((o) => !o))}
        className={`flex min-h-10 cursor-pointer flex-wrap items-center gap-1.5 rounded-lg border border-solid bg-white px-3 py-1.5 shadow-xs ${open ? "border-brand-400" : "border-gray-300"}`}
      >
        {value.length === 0 && <span className="text-sm text-gray-400">{placeholder}</span>}
        {value.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 rounded-md border border-solid border-gray-300 bg-white px-1.5 py-0.5 text-xs font-medium text-gray-700">
            {v}
            <button
              type="button"
              aria-label={`Remove ${v}`}
              onClick={(e) => (e.stopPropagation(), toggle(v))}
              className="grid cursor-pointer place-items-center border-0 bg-transparent p-0 text-gray-400 hover:text-gray-700"
            >
              <XIcon className="size-3" />
            </button>
          </span>
        ))}
      </div>
      {open && (
        <div role="listbox" aria-multiselectable="true" className="select-panel max-h-64 overflow-y-auto">
          {options.map((o) => {
            const on = value.includes(o);
            return (
              <button
                key={o}
                type="button"
                role="option"
                aria-selected={on}
                disabled={!on && full}
                onClick={() => toggle(o)}
                className={`select-option disabled:cursor-not-allowed disabled:opacity-40 ${on ? "select-option-selected" : ""}`}
              >
                <span className="flex-1 truncate">{o}</span>
                {on && <span aria-hidden="true">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Small brand-outline button, e.g. "Edit". */
export function OutlineButton({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-solid border-brand-500 bg-white px-3 text-sm font-semibold text-brand-500 hover:bg-brand-25"
    >
      {children}
    </button>
  );
}

/** Filled small brand button with a plus, e.g. "Add Co-buyer". */
export function AddButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 w-fit cursor-pointer items-center justify-center gap-1.5 rounded-lg border-0 bg-brand-600 px-3.5 text-sm font-semibold text-white hover:bg-brand-700"
    >
      <PlusIcon className="size-4" />
      {children}
    </button>
  );
}
