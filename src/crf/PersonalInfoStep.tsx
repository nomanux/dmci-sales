import { DateField, Field, NameFields, SectionTitle, TextField } from "./fields";
import Input from "../Input";
import type { CrfData } from "./data";

/** Step 2, Figma 175307:197645 "Your Personal Information (Web)". Also reused read-only on step 3. */
export function PersonalFields({ data, onChange, disabled = false }: { data: CrfData; onChange: (d: CrfData) => void; disabled?: boolean }) {
  const p = data.personal;
  const set = (patch: Partial<CrfData["personal"]>) => onChange({ ...data, personal: { ...p, ...patch } });
  const mismatch = p.confirmEmail !== "" && p.email !== p.confirmEmail;
  return (
    <NameFields value={p} onChange={(next) => onChange({ ...data, personal: next })} disabled={disabled} breakAfterSuffix>
      <TextField label="Email Address" required type="email" value={p.email} onChange={(v) => set({ email: v })} placeholder="Enter email address" disabled={disabled} />
      <Field
        label="Confirm Email Address"
        required
        hint={mismatch && <span className="text-sm text-error-600">Email addresses do not match.</span>}
      >
        <Input
          size="md"
          type="email"
          value={p.confirmEmail}
          onChange={(e) => set({ confirmEmail: e.target.value })}
          placeholder="Re-enter email address"
          disabled={disabled}
          clearable={false}
          aria-invalid={mismatch}
        />
      </Field>
      <DateField label="Date of Birth" required value={p.birthDate} onChange={(v) => set({ birthDate: v })} disabled={disabled} />
    </NameFields>
  );
}

export default function PersonalInfoStep({ data, onChange }: { data: CrfData; onChange: (d: CrfData) => void }) {
  return (
    <div className="flex flex-col gap-6">
      <SectionTitle required>Personal Information</SectionTitle>
      <PersonalFields data={data} onChange={onChange} />
    </div>
  );
}
