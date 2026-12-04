import { useId, useState, type ReactNode } from "react";
import {
  AddButton,
  CIVIL_STATUSES,
  COUNTRIES,
  Collapsible,
  DateField,
  GENDERS,
  Grid,
  IdDropzone,
  NATIONALITIES,
  NameFields,
  OutlineButton,
  PhoneField,
  SectionTitle,
  SelectField,
  TextField,
} from "./fields";
import { PersonalFields } from "./PersonalInfoStep";
import { emptyCoBuyer, type CoBuyer, type CrfData, type Spouse } from "./data";
import { TrashIcon } from "../icons";
import usersIcon from "../reservation/assets/icons/users-02.svg";

/**
 * Step 3, Figma 175307:198388 (Private Individual), 175307:198007 (Company representative,
 * married, with a co-buyer) and 175307:198495 (foreign address).
 */
export default function AdditionalInfoStep({ data, onChange }: { data: CrfData; onChange: (d: CrfData) => void }) {
  const [editingPersonal, setEditingPersonal] = useState(false);
  const set = (patch: Partial<CrfData>) => onChange({ ...data, ...patch });
  const married = data.civilStatus === "Married";

  const updateCoBuyer = (key: number, next: CoBuyer) => set({ coBuyers: data.coBuyers.map((c) => (c.key === key ? next : c)) });
  const addCoBuyer = () => set({ coBuyers: [...data.coBuyers, emptyCoBuyer()] });

  return (
    <div className="flex flex-col gap-12">
      <AccountType value={data.accountType} onChange={(accountType) => set({ accountType })} />

      <div className="flex flex-col gap-6">
        <SectionTitle
          required
          action={<OutlineButton onClick={() => setEditingPersonal((e) => !e)}>{editingPersonal ? "Done" : "Edit"}</OutlineButton>}
        >
          Personal Information
        </SectionTitle>
        <PersonalFields data={data} onChange={onChange} disabled={!editingPersonal} />
      </div>

      {data.accountType === "company" && (
        <div className="flex flex-col gap-6">
          <SectionTitle required>Company Information</SectionTitle>
          <TextField label="Company Name" required value={data.companyName} onChange={(companyName) => set({ companyName })} placeholder="Enter company name" />
        </div>
      )}

      <div className="flex flex-col gap-6">
        <SectionTitle required>Additional Personal Information</SectionTitle>
        <Grid>
          <SelectField label="Gender" required options={GENDERS} value={data.gender} onChange={(gender) => set({ gender })} />
          <SelectField label="Civil status" required options={CIVIL_STATUSES} value={data.civilStatus} onChange={(civilStatus) => set({ civilStatus })} />
          <SelectField label="Nationality" required options={NATIONALITIES} value={data.nationality} onChange={(nationality) => set({ nationality })} />
          <PhoneField
            label="Mobile"
            required
            code={data.mobileCode}
            number={data.mobile}
            onCode={(mobileCode) => set({ mobileCode })}
            onNumber={(mobile) => set({ mobile })}
          />
          <PhoneField
            label="Landline"
            code={data.landlineCode}
            number={data.landline}
            onCode={(landlineCode) => set({ landlineCode })}
            onNumber={(landline) => set({ landline })}
          />
          <div className="hidden md:block" />
          <SelectField label="Country" required options={COUNTRIES} value={data.country} onChange={(country) => set({ country })} />
          <TextField label="State/Province/Region" required value={data.region} onChange={(region) => set({ region })} placeholder="Enter state/province/region" />
          <TextField label="City/Municipality" required value={data.city} onChange={(city) => set({ city })} placeholder="Enter city/municipality" />
          {data.country === "Philippines" || data.country === "" ? (
            <TextField label="Barangay" value={data.barangay} onChange={(barangay) => set({ barangay })} placeholder="Enter Barangay" />
          ) : null}
          <TextField
            label="House No./Building/Street"
            required
            value={data.street}
            onChange={(street) => set({ street })}
            placeholder="Enter House No./Building/Street"
            className={data.country === "Philippines" || data.country === "" ? "md:col-span-2" : "md:col-span-3"}
          />
        </Grid>

        {married && <SpouseFields title="Spouse information" idTitle="Spouse ID (Front Side)" value={data.spouse} onChange={(spouse) => set({ spouse })} />}
      </div>

      <div className="flex flex-col gap-4 rounded-xl bg-gray-50 p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-lg font-semibold leading-7 text-brand-500">
            <img src={usersIcon} alt="" width={24} height={24} className="block size-6" />
            Co-Buyer Information (Optional)
          </span>
          {data.coBuyers.length === 0 && <AddButton onClick={addCoBuyer}>Add Co-buyer</AddButton>}
        </div>
        {data.coBuyers.map((c, i) => (
          <CoBuyerCard
            key={c.key}
            index={i}
            value={c}
            onChange={(next) => updateCoBuyer(c.key, next)}
            onRemove={() => set({ coBuyers: data.coBuyers.filter((x) => x.key !== c.key) })}
          />
        ))}
        {data.coBuyers.length > 0 && <AddButton onClick={addCoBuyer}>Additional Co-buyer</AddButton>}
      </div>
    </div>
  );
}

function AccountType({ value, onChange }: { value: CrfData["accountType"]; onChange: (v: CrfData["accountType"]) => void }) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label="Account type" className="flex flex-col items-stretch gap-3 md:flex-row md:items-center md:gap-10">
      <AccountCard name={name} checked={value === "individual"} onSelect={() => onChange("individual")} title="Private Individual">
        I am a private individual OR a representative of a private partnership.
      </AccountCard>
      <span className="text-center text-base text-gray-400">or</span>
      <AccountCard name={name} checked={value === "company"} onSelect={() => onChange("company")} title="Company representative">
        I am a representative of a company or corporation.
      </AccountCard>
    </div>
  );
}

function AccountCard({ name, checked, onSelect, title, children }: { name: string; checked: boolean; onSelect: () => void; title: string; children: ReactNode }) {
  return (
    <label
      className={`flex flex-1 cursor-pointer items-start gap-3 rounded-xl border border-solid p-4 transition-colors ${
        checked ? "border-brand-400 bg-[#f0f5ff]" : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border border-solid peer-focus-visible:ring-2 peer-focus-visible:ring-brand-400 ${
          checked ? "border-brand-600 bg-brand-600" : "border-gray-300 bg-white"
        }`}
      >
        {checked && <span className="size-1.5 rounded-full bg-white" />}
      </span>
      <span className="flex flex-col gap-1">
        <span className={`text-base font-medium leading-6 ${checked ? "text-gray-900" : "text-gray-700"}`}>{title}</span>
        <span className="text-xs leading-[18px] text-gray-600">{children}</span>
      </span>
    </label>
  );
}

function SpouseFields({ title, idTitle, value, onChange }: { title: string; idTitle: string; value: Spouse; onChange: (v: Spouse) => void }) {
  return (
    <Collapsible title={title}>
      <NameFields value={value} onChange={onChange}>
        <DateField label="Date of Birth" required value={value.birthDate} onChange={(birthDate) => onChange({ ...value, birthDate })} />
        <SelectField label="Nationality" required options={NATIONALITIES} value={value.nationality} onChange={(nationality) => onChange({ ...value, nationality })} />
      </NameFields>
      <IdDropzone title={idTitle} value={value.id} onChange={(id) => onChange({ ...value, id })} />
    </Collapsible>
  );
}

function CoBuyerCard({ index, value, onChange, onRemove }: { index: number; value: CoBuyer; onChange: (v: CoBuyer) => void; onRemove: () => void }) {
  const set = (patch: Partial<CoBuyer>) => onChange({ ...value, ...patch });
  return (
    <div className="flex flex-col gap-6 rounded-xl border border-solid border-gray-200 bg-white p-4">
      <Collapsible
        variant="plain"
        title={`Co-Buyer #${index + 1}`}
        actions={
          <button
            type="button"
            aria-label={`Remove Co-Buyer #${index + 1}`}
            onClick={onRemove}
            className="grid size-7 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-error-600 hover:bg-error-50"
          >
            <TrashIcon className="size-4" />
          </button>
        }
      >
        <NameFields value={value} onChange={onChange}>
          <TextField label="Email Address" required type="email" value={value.email} onChange={(email) => set({ email })} placeholder="Enter email address" />
          <DateField label="Date of Birth" required value={value.birthDate} onChange={(birthDate) => set({ birthDate })} />
          <PhoneField label="Mobile" required code={value.mobileCode} number={value.mobile} onCode={(mobileCode) => set({ mobileCode })} onNumber={(mobile) => set({ mobile })} />
          <SelectField label="Nationality" required options={NATIONALITIES} value={value.nationality} onChange={(nationality) => set({ nationality })} />
          <SelectField label="Civil status" options={CIVIL_STATUSES} value={value.civilStatus} onChange={(civilStatus) => set({ civilStatus })} />
        </NameFields>
        <IdDropzone title="ID (Front Side)" value={value.id} onChange={(id) => set({ id })} />
        {value.civilStatus === "Married" && (
          <SpouseFields title="Spouse information" idTitle="ID (Front Side)" value={value.spouse} onChange={(spouse) => set({ spouse })} />
        )}
      </Collapsible>
    </div>
  );
}
