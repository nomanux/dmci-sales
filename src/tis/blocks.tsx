import {
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import Button from "../Button";
import Checkbox from "../Checkbox";
import DatePicker from "../DatePicker";
import Input from "../Input";
import Select, { type SelectOption } from "../Select";
import { ChevronDownIcon, ChevronUpIcon } from "../icons";
import { coBuyerIconUrl, plusWhiteIconUrl, trashIconUrl } from "../assets/figmaAssets";
import { IdDropzone, type IdImage } from "./fields";

/**
 * Form sections for the TIS (Tenant Information Sheet) steps.
 * Taken from the ra-form-v2 "Client/Company Representative" step
 * (src/BuyerDetailsStep.tsx), which matches the TIS Figma field for field:
 * personal details, birth place, contact, addresses, occupation, office
 * address and spouse. Field values stay uncontrolled, as in ra-form-v2.
 */

export const toOptions = (...labels: string[]): SelectOption[] =>
  labels.map((label) => ({ label, value: label }));

export const PREFIXES = toOptions("Mr", "Ms", "Mrs", "Dr", "Atty", "Engr");
export const SUFFIXES = toOptions("Jr.", "Sr.", "II", "III", "IV");
export const CIVIL_STATUSES = toOptions(
  "Single",
  "Married",
  "Widowed",
  "Separated",
  "Annulled",
);
export const NATIONALITIES = toOptions(
  "Filipino",
  "American",
  "Chinese",
  "Japanese",
  "Korean",
  "Indian",
  "Other",
);
export const CITIZENSHIPS = toOptions("Filipino", "Dual citizen", "Foreign");
export const GENDERS = toOptions("Male", "Female");
export const COUNTRIES = toOptions(
  "Philippines",
  "United States",
  "Canada",
  "Singapore",
  "United Arab Emirates",
  "Saudi Arabia",
  "Japan",
  "Australia",
  "United Kingdom",
);
export const OWNERSHIP_CATEGORIES = toOptions(
  "Owned",
  "Mortgaged",
  "Rented",
  "Living with relatives",
  "Company provided",
);
const OCCUPATIONS = toOptions(
  "Employed",
  "Self-employed",
  "Business owner",
  "Professional",
  "Overseas Filipino Worker",
  "Retired",
  "Student",
  "Unemployed",
);
// Occupations that come with an employer/business, so the Business and
// Office Address panels apply.
const WORKING_OCCUPATIONS = [
  "Employed",
  "Self-employed",
  "Business owner",
  "Professional",
  "Overseas Filipino Worker",
];
const INDUSTRIES = toOptions(
  "Banking and Finance",
  "BPO",
  "Construction",
  "Education",
  "Government",
  "Healthcare",
  "Information Technology",
  "Manufacturing",
  "Real Estate",
  "Retail",
  "Other",
);
const OCCUPATION_BASES = toOptions("Local", "Overseas");
const SALARY_BRACKETS = toOptions(
  "Below ₱30,000",
  "₱30,000 – ₱59,999",
  "₱60,000 – ₱99,999",
  "₱100,000 – ₱199,999",
  "₱200,000 and above",
);
const DESIGNATIONS = toOptions(
  "Rank and file",
  "Supervisor",
  "Manager",
  "Director",
  "Executive",
  "Owner/Partner",
);

export const PHONE_COUNTRIES = [
  { code: "PH", flag: "🇵🇭", dial: "+63", placeholder: "+63 (900) 000-0000" },
  { code: "US", flag: "🇺🇸", dial: "+1", placeholder: "+1 (555) 000-0000" },
  { code: "SG", flag: "🇸🇬", dial: "+65", placeholder: "+65 0000 0000" },
  { code: "AE", flag: "🇦🇪", dial: "+971", placeholder: "+971 00 000 0000" },
  { code: "JP", flag: "🇯🇵", dial: "+81", placeholder: "+81 00 0000 0000" },
];

// Windows has no flag-emoji glyphs (🇵🇭 renders as the letters "PH"), so the
// default country's flag is drawn here to match the design on every OS.
export function PhilippinesFlag() {
  return (
    <svg
      width="20"
      height="14"
      viewBox="0 0 20 14"
      aria-hidden="true"
      className="shrink-0 rounded-[2px]"
    >
      <rect width="20" height="7" fill="#0038A8" />
      <rect y="7" width="20" height="7" fill="#CE1126" />
      <path d="M0 0L12.1 7L0 14Z" fill="#FFFFFF" />
      <circle cx="4.2" cy="7" r="1.6" fill="#FCD116" />
      <circle cx="1.2" cy="2" r="0.6" fill="#FCD116" />
      <circle cx="1.2" cy="12" r="0.6" fill="#FCD116" />
      <circle cx="9.4" cy="7" r="0.6" fill="#FCD116" />
    </svg>
  );
}

export const GRID_3 = "grid grid-cols-1 md:grid-cols-3 gap-x-5 gap-y-3 items-start";
export const GRID_2 = "grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-3 items-start";

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

export function Divider() {
  return <hr className="m-0 border-0 border-t border-gray-200" />;
}

export function SectionHeading({
  title,
  description,
  required = false,
  size = "lg",
  children,
}: {
  title: string;
  description?: string;
  required?: boolean;
  size?: "lg" | "md";
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3
          className={`m-0 font-semibold text-brand-500 ${
            size === "lg"
              ? "text-base leading-6 md:text-lg md:leading-7"
              : "text-base leading-6"
          }`}
        >
          {title}
          {required && <span className="text-brand-600">*</span>}
        </h3>
        {children}
      </div>
      {description && (
        <p className="m-0 text-sm leading-5 text-gray-600">{description}</p>
      )}
    </div>
  );
}

export function Field({
  label,
  required = false,
  hint,
  className = "",
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={"flex flex-col gap-1.5 min-w-0 " + className}>
      <span className="flex gap-0.5 text-sm font-medium leading-5 text-gray-700">
        {label}
        {required && <span className="text-brand-600">*</span>}
      </span>
      {children}
      {hint && <p className="m-0 text-sm leading-5 text-gray-600">{hint}</p>}
    </div>
  );
}

export function TextField({
  label,
  required = false,
  hint,
  className,
  ...inputProps
}: {
  label: string;
  required?: boolean;
  hint?: string;
  className?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "className">) {
  return (
    <Field label={label} required={required} hint={hint} className={className}>
      <Input size="sm" aria-label={label} {...inputProps} />
    </Field>
  );
}

export function SelectField({
  label,
  required = false,
  hint,
  className,
  options,
  placeholder,
  value,
  onChange,
  disabled,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  className?: string;
  options: SelectOption[];
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <Field label={label} required={required} hint={hint} className={className}>
      <Select
        size="sm"
        aria-label={label}
        options={options}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
      />
    </Field>
  );
}

export function DateField({
  label,
  required = false,
  value,
  onChange,
  max,
}: {
  label: string;
  required?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  max?: string;
}) {
  return (
    <Field label={label} required={required}>
      <DatePicker
        size="sm"
        aria-label={label}
        placeholder="MM/DD/YYYY"
        value={value}
        onChange={onChange}
        max={max}
      />
    </Field>
  );
}

export function TextArea({
  className = "",
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={3}
      className={"input-field min-h-16 resize-y py-1.5 " + className}
      {...rest}
    />
  );
}

export function PhoneField({
  label,
  required = false,
}: {
  label: string;
  required?: boolean;
}) {
  const [countryCode, setCountryCode] = useState(PHONE_COUNTRIES[0].code);
  const country =
    PHONE_COUNTRIES.find((c) => c.code === countryCode) ?? PHONE_COUNTRIES[0];

  return (
    <Field label={label} required={required}>
      <div className="flex gap-1.5">
        {/* Native <select> sits invisibly over the flag so the OS picker still handles input. */}
        <div className="select-trigger select-sm relative w-16 shrink-0 focus-within:border-brand-400">
          {country.code === "PH" ? (
            <PhilippinesFlag />
          ) : (
            <span className="text-xs font-semibold text-gray-700">
              {country.code}
            </span>
          )}
          <ChevronDownIcon className="pointer-events-none h-4 w-4 shrink-0 text-gray-500" />
          <select
            aria-label={label + " country code"}
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
          >
            {PHONE_COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.code} {c.dial}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1 min-w-0">
          <Input
            size="sm"
            type="tel"
            aria-label={label}
            placeholder={country.placeholder}
          />
        </div>
      </div>
    </Field>
  );
}

export function CheckboxField({
  label,
  className = "",
  ...checkboxProps
}: { label: ReactNode; className?: string } & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "className"
>) {
  return (
    <label
      className={
        "flex items-center gap-2 cursor-pointer text-sm leading-5 text-gray-700 " +
        className
      }
    >
      <Checkbox {...checkboxProps} />
      <span>{label}</span>
    </label>
  );
}

export function RadioGroup({
  label,
  options,
  value,
  onChange,
  className = "",
}: {
  label: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={"flex flex-wrap gap-x-5 gap-y-3 " + className}
    >
      {options.map((option) => (
        <label
          key={option.value}
          // relative: anchors the absolutely-positioned sr-only input here, so it
          // can't escape <main>'s scroll area and stretch the whole page.
          className="relative flex items-center gap-2 cursor-pointer text-sm leading-5 text-gray-700"
        >
          <input
            type="radio"
            name={name}
            className="peer sr-only"
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-white transition-colors peer-checked:border-brand-600 peer-checked:bg-brand-600 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-400 peer-focus-visible:ring-offset-2">
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
          </span>
          {option.label}
        </label>
      ))}
    </div>
  );
}

export const YES_NO = [
  { label: "No", value: "no" },
  { label: "Yes", value: "yes" },
];

/** "<Person> ID (Front Side)" upload box, using the ID drop zone in ./fields. */
export function IdUploadCard({ title }: { title: string }) {
  const [id, setId] = useState<IdImage>(null);
  return <IdDropzone title={title} value={id} onChange={setId} />;
}

/** Bordered entry card (co-lessee, occupant) with remove + collapse actions. */
export function EntryCard({
  title,
  onRemove,
  children,
}: {
  title: string;
  onRemove?: () => void;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="rounded-xl border border-gray-200 bg-white px-2 md:px-5">
      <div
        className={`flex items-center justify-between gap-4 py-5 ${expanded ? "border-b border-gray-200" : ""}`}
      >
        <h4 className="m-0 text-base font-semibold leading-6 text-brand-500">
          {title}
        </h4>
        <div className="flex items-center gap-6">
          {onRemove && (
            <button
              type="button"
              aria-label={"Remove " + title}
              onClick={onRemove}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent hover:bg-error-50"
            >
              <img src={trashIconUrl} alt="" width={20} height={20} />
            </button>
          )}
          <button
            type="button"
            aria-label={(expanded ? "Collapse " : "Expand ") + title}
            aria-expanded={expanded}
            onClick={() => setExpanded((e) => !e)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-brand-700 hover:bg-gray-50"
          >
            {expanded ? (
              <ChevronUpIcon className="h-5 w-5" />
            ) : (
              <ChevronDownIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>
      {expanded && <div className="flex flex-col gap-6 py-5">{children}</div>}
    </div>
  );
}

/** Gray section shell with the users icon — Co-lessee block. */
export function GroupPanel({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="-mx-2 md:mx-0 flex flex-col gap-6 rounded-xl bg-gray-50 px-2 py-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img src={coBuyerIconUrl} alt="" width={24} height={24} />
          <h3 className="m-0 text-base leading-6 md:text-lg md:leading-7 font-semibold text-brand-500">
            {title}
          </h3>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export function AddEntryButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <Button variant="primary" size="md" className="w-fit" onClick={onClick}>
      <img src={plusWhiteIconUrl} alt="" width={20} height={20} />
      {label}
    </Button>
  );
}

export function ConfirmBox({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-brand-100 bg-white px-4 py-3.5">
      <CheckboxField label={label} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section blocks                                                      */
/* ------------------------------------------------------------------ */

export type PersonalFieldKey =
  | "prefix"
  | "first"
  | "middle"
  | "last"
  | "suffix"
  | "dob"
  | "religion"
  | "civilStatus"
  | "nationality"
  | "citizenship"
  | "gender";

export const NAME_FIELDS: PersonalFieldKey[] = [
  "prefix",
  "first",
  "middle",
  "last",
  "suffix",
];

export function MiddleNameField() {
  const [noMiddleName, setNoMiddleName] = useState(false);
  return (
    <Field label="Middle Name">
      <Input
        size="sm"
        aria-label="Middle Name"
        placeholder="Enter middle name"
        disabled={noMiddleName}
      />
      <CheckboxField
        label="No Middle Name"
        className="mt-0.5"
        checked={noMiddleName}
        onChange={(e) => setNoMiddleName(e.target.checked)}
      />
    </Field>
  );
}

export function PersonalDetailsFields({
  fields,
  optional = [],
  civilStatus,
  onCivilStatusChange,
  dob,
  onDobChange,
  nationalityHint = false,
}: {
  fields: PersonalFieldKey[];
  /** Fields shown without the required asterisk (middle name and suffix always are). */
  optional?: PersonalFieldKey[];
  civilStatus?: string;
  onCivilStatusChange?: (value: string) => void;
  dob?: string;
  onDobChange?: (value: string) => void;
  nationalityHint?: boolean;
}) {
  const required = (key: PersonalFieldKey) => !optional.includes(key);

  const renderField = (key: PersonalFieldKey) => {
    switch (key) {
      case "prefix":
        return (
          <SelectField
            key={key}
            label="Prefix"
            required={required(key)}
            options={PREFIXES}
          />
        );
      case "first":
        return (
          <TextField
            key={key}
            label="First Name"
            required={required(key)}
            placeholder="Enter first name"
          />
        );
      case "middle":
        return <MiddleNameField key={key} />;
      case "last":
        return (
          <TextField
            key={key}
            label="Last Name"
            required={required(key)}
            placeholder="Enter last name"
          />
        );
      case "suffix":
        return (
          <SelectField
            key={key}
            label="Suffix"
            options={SUFFIXES}
            placeholder="Select suffix"
          />
        );
      case "dob":
        return (
          <DateField
            key={key}
            label="Date of Birth"
            required={required(key)}
            value={dob}
            onChange={onDobChange}
          />
        );
      case "religion":
        return (
          <TextField
            key={key}
            label="Religion"
            required={required(key)}
            placeholder="Enter religion"
          />
        );
      case "civilStatus":
        return (
          <SelectField
            key={key}
            label="Civil Status"
            required={required(key)}
            options={CIVIL_STATUSES}
            value={civilStatus}
            onChange={onCivilStatusChange}
          />
        );
      case "nationality":
        return (
          <SelectField
            key={key}
            label="Nationality"
            required={required(key)}
            options={NATIONALITIES}
            hint={
              nationalityHint
                ? "Where you come from (Origin/ethnicity)"
                : undefined
            }
          />
        );
      case "citizenship":
        return (
          <SelectField
            key={key}
            label="Citizenship"
            required={required(key)}
            options={CITIZENSHIPS}
          />
        );
      case "gender":
        return (
          <SelectField
            key={key}
            label="Gender"
            required={required(key)}
            options={GENDERS}
          />
        );
    }
  };

  return <div className={GRID_3}>{fields.map(renderField)}</div>;
}

export function BirthPlaceFields() {
  return (
    <div className={GRID_3}>
      <SelectField label="Country" required options={COUNTRIES} />
      <TextField
        label="State/Province"
        required
        placeholder="Enter state/province"
      />
      <TextField
        label="City/Municipality"
        required
        placeholder="Enter city/municipality"
      />
    </div>
  );
}

export function ContactFields() {
  return (
    <div className={GRID_3}>
      <TextField
        label="Email Address 1"
        required
        type="email"
        placeholder="demomail@gmail.com"
      />
      <TextField
        label="Email Address 2"
        type="email"
        placeholder="demomail@gmail.com"
      />
      <PhoneField label="Mobile Number 1" required />
      <PhoneField label="Mobile Number 2" />
      <PhoneField label="Landline" />
    </div>
  );
}

export function AddressFields({ disabled = false }: { disabled?: boolean }) {
  return (
    <div className={GRID_3}>
      <SelectField
        label="Country"
        required
        options={COUNTRIES}
        disabled={disabled}
      />
      <TextField
        label="State/Province"
        required
        placeholder="Enter state/province"
        disabled={disabled}
      />
      <TextField
        label="City/Municipality"
        required
        placeholder="Enter city/municipality"
        disabled={disabled}
      />
      <TextField
        label="Barangay"
        required
        placeholder="Enter barangay"
        disabled={disabled}
      />
      <TextField
        label="House No./Building/Street"
        required
        placeholder="Enter house no./building/street"
        className="md:col-span-2"
        disabled={disabled}
      />
      <TextField
        label="Zip Code"
        required
        placeholder="Enter zip code"
        disabled={disabled}
      />
    </div>
  );
}

export function PresentAndHomeAddress({
  headingSize = "lg",
}: {
  headingSize?: "lg" | "md";
}) {
  const [sameAsPresent, setSameAsPresent] = useState(false);
  return (
    <>
      <div className="flex flex-col gap-3">
        <SectionHeading title="Present Address" size={headingSize} />
        <AddressFields />
      </div>
      {headingSize === "lg" && <Divider />}
      <div className="flex flex-col gap-3">
        <SectionHeading title="Home Address" size={headingSize}>
          <CheckboxField
            label="Same as present address"
            checked={sameAsPresent}
            onChange={(e) => setSameAsPresent(e.target.checked)}
          />
        </SectionHeading>
        <AddressFields disabled={sameAsPresent} />
      </div>
    </>
  );
}

export function OfficeAddressPanel({ className }: { className: string }) {
  return (
    <div
      className={
        "flex flex-col gap-5 rounded-xl border border-gray-100 px-2 py-4 md:p-5 " +
        className
      }
    >
      <SectionHeading title="Office Address Information" size="md" />
      <div className={GRID_3}>
        <SelectField label="Country" required options={COUNTRIES} />
        <TextField
          label="State/Province"
          required
          placeholder="Enter state/province"
        />
        <TextField
          label="City/Municipality"
          required
          placeholder="Enter city/municipality"
        />
        <TextField label="Barangay" required placeholder="Enter barangay" />
        <TextField
          label="No./Floor/Room"
          required
          placeholder="Enter no./floor/room"
        />
        <div className="hidden md:block" />
        <TextField
          label="House No./Building/Street"
          required
          placeholder="Enter house no./building/street"
          className="md:col-span-2"
        />
        <TextField label="Zip Code" required placeholder="Enter zip code" />
        <PhoneField label="Office Contact Number" required />
      </div>
    </div>
  );
}

export function OccupationFields({
  subject,
  onGrayBackground = false,
}: {
  subject: "client" | "spouse";
  /** Inside a gray panel (spouse block) the office panel flips to white. */
  onGrayBackground?: boolean;
}) {
  const [occupation, setOccupation] = useState("Employed");
  const [industry, setIndustry] = useState<string>();
  const hasEmployer = WORKING_OCCUPATIONS.includes(occupation);
  const whose = subject === "spouse" ? "your spouse's" : "your";

  return (
    <div className="flex flex-col gap-6">
      <SectionHeading
        title="Occupation Information"
        description={`Identify the client's ${subject === "spouse" ? "spouse's " : ""}employment status or profession.`}
      />
      <div className={GRID_2}>
        <SelectField
          label="Selected Occupation"
          required
          options={OCCUPATIONS}
          value={occupation}
          onChange={setOccupation}
          hint="This selection will determine which additional fields are required."
        />
        <TextField
          label="Tax Identification Number"
          required
          placeholder="Enter tax identification number"
        />
      </div>

      {hasEmployer && (
        <>
          <div
            className={
              "flex flex-col gap-5 rounded-xl border border-brand-100 bg-brand-25 px-2 py-4 md:p-5 " +
              // On the white card, sit 8px from its edge on phones (like the spouse box).
              (onGrayBackground ? "" : "-mx-2 md:mx-0")
            }
          >
            <SectionHeading
              title="Business and Employment Information."
              size="md"
              description={`Please provide details about ${whose} employer or business.`}
            />
            <div className={GRID_2}>
              <TextField
                label="Employer/Practice/Business Name"
                required
                placeholder="Enter company or business name"
              />
              <TextField
                label="Job Title"
                required
                placeholder="Enter job title"
              />
              <SelectField
                label="Industry/Sector"
                required
                options={INDUSTRIES}
                value={industry}
                onChange={setIndustry}
              />
              <TextField
                label="Please Specify “Other” Industry/Sector"
                required
                placeholder="Enter industry/sector name"
                disabled={industry !== "Other"}
              />
              <SelectField
                label="Base of Occupation"
                required
                options={OCCUPATION_BASES}
                hint="Identifies work location scope"
              />
              <SelectField
                label="Employee Salary/Income Bracket"
                required
                options={SALARY_BRACKETS}
              />
              <TextField
                label="Length of Work (In year)"
                required
                type="number"
                min={0}
                placeholder="Enter number of year/s"
              />
              <SelectField
                label="Level of Designation"
                required
                options={DESIGNATIONS}
              />
              <TextField
                label="Professional Practice"
                required
                placeholder="Enter professional practice"
              />
            </div>
          </div>
          <OfficeAddressPanel
            className={
              onGrayBackground ? "bg-white" : "bg-gray-50 -mx-2 md:mx-0"
            }
          />
        </>
      )}
    </div>
  );
}

/** Collapsible gray block shown when the lessee/co-lessee is married. */
export function SpouseInformation({ onWhiteCard = false }: { onWhiteCard?: boolean }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="-mx-2 md:mx-0 flex flex-col gap-6 rounded-xl bg-gray-50 px-2 py-4 md:p-5">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full cursor-pointer items-center justify-between border-0 bg-transparent p-0 text-left"
      >
        <span className="text-base leading-6 md:text-lg md:leading-7 font-semibold text-brand-500">
          Spouse Information
        </span>
        <span className="flex h-8 w-8 items-center justify-center text-brand-700">
          {expanded ? (
            <ChevronUpIcon className="h-5 w-5" />
          ) : (
            <ChevronDownIcon className="h-5 w-5" />
          )}
        </span>
      </button>

      {expanded && (
        <>
          <div className="flex flex-col gap-3">
            <SectionHeading title="Personal Details" size="md" />
            <PersonalDetailsFields
              fields={[
                ...NAME_FIELDS,
                "dob",
                "religion",
                "gender",
                "nationality",
                "citizenship",
              ]}
            />
          </div>
          <IdUploadCard title="Spouse ID (Front Side)" />
          <div className="flex flex-col gap-3">
            <SectionHeading title="Birth Place Information" size="md" />
            <BirthPlaceFields />
          </div>
          <div className="flex flex-col gap-3">
            <SectionHeading title="Contact Information" size="md" />
            <ContactFields />
          </div>
          {onWhiteCard && <Divider />}
          <OccupationFields subject="spouse" onGrayBackground />
        </>
      )}
    </div>
  );
}


/** List of entry ids for repeatable cards (co-lessees, occupants, contacts). */
export function useEntryList(initialCount = 1) {
  const [ids, setIds] = useState(() => Array.from({ length: initialCount }, (_, i) => i + 1));
  const nextId = useRef(initialCount + 1);
  const add = () => setIds((prev) => [...prev, nextId.current++]);
  const remove = (id: number) => setIds((prev) => prev.filter((i) => i !== id));
  return { ids, add, remove };
}
