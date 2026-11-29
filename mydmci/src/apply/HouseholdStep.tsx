import { useId, type ReactNode } from "react";
import Input from "@/Input";
import Select from "@/Select";
import { PhilippinesFlag } from "@/BuyerDetailsStep";
import type { EmergencyContact, Helper, Occupant, TisDraft } from "./tisData";
import { primaryBtn, tertiaryBtn } from "./ApplyLayout";
import trashIcon from "../assets/icons/trash-02-error.svg";
import plusWhite from "../assets/icons/plus-white.svg";
import plusBrand from "../assets/icons/plus-brand.svg";

/**
 * TIS step 4: occupants, pets, domestic helpers, vehicles and emergency contacts.
 * Figma: DMCI-SID-Portal, "Client/Company Representative" (Household and vehicles) 163745:117097.
 */

const opts = (values: string[]) => values.map((v) => ({ value: v, label: v }));
const PET_COUNTS = opts(["1", "2", "3", "4 or more"]);
const POSITIONS = opts(["Domestic Helper", "Driver", "Nanny", "Caregiver"]);
const VEHICLE_COUNTS = opts(["0", "1", "2", "3", "4 or more"]);
const RELATIONSHIPS = opts(["Parent", "Sibling", "Child", "Relative", "Friend", "Other"]);

type Patch = (change: Partial<TisDraft>) => void;

function Label({ children, required }: { children: string; required?: boolean }) {
  return (
    <span className="flex items-center gap-0.5 text-sm font-medium leading-5 text-[#374151]">
      {children}
      {required && (
        <span aria-hidden className="text-[#06318a]">
          *
        </span>
      )}
    </span>
  );
}

/** Visible label + control. Each control carries its own aria-label, so the label is visual only. */
function Field({ label, required, children, hint }: { label: string; required?: boolean; children: ReactNode; hint?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label required={required}>{label}</Label>
      {children}
      {hint && <p className="m-0 text-sm leading-5 text-[#535862]">{hint}</p>}
    </div>
  );
}

function YesNo({ name, value, onChange, label }: { name: string; value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex h-8 items-center gap-5">
      {[true, false].map((v) => (
        <label key={String(v)} className="flex cursor-pointer items-center gap-2 text-sm font-medium leading-5 text-[#374151]">
          <input type="radio" name={name} checked={value === v} onChange={() => onChange(v)} className="peer sr-only" />
          <span
            aria-hidden
            className={`flex size-4 items-center justify-center rounded-full peer-focus-visible:ring-4 peer-focus-visible:ring-[#06318a]/20 ${
              value === v ? "bg-[#06318a]" : "border border-solid border-[#d1d5db] bg-white"
            }`}
          >
            {value === v && <span className="size-1.5 rounded-full bg-white" />}
          </span>
          {v ? "Yes" : "No"}
        </label>
      ))}
    </div>
  );
}

function SectionTitle({ children, sub }: { children: string; sub?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="m-0 text-xl font-semibold leading-[30px] text-[#07389d]">{children}</h2>
      {sub && <p className="m-0 text-sm leading-5 text-[#535862]">{sub}</p>}
    </div>
  );
}

const divider = <hr className="m-0 h-px w-full border-0 bg-[#e5e7eb]" />;

function OccupantCard({
  index,
  occupant,
  onChange,
  onRemove,
}: {
  index: number;
  occupant: Occupant;
  onChange: (o: Occupant) => void;
  onRemove?: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-solid border-[#e5e7eb] bg-white px-5 pb-6 pt-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="m-0 text-base font-semibold leading-6 text-[#07389d]">Occupant Entry #{index + 1}</h3>
        {onRemove && (
          <button
            type="button"
            aria-label={`Remove occupant ${index + 1}`}
            onClick={onRemove}
            className="flex cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-2 hover:bg-[#fef3f2]"
          >
            <img src={trashIcon} alt="" width={20} height={20} className="block size-5" />
          </button>
        )}
      </div>
      <hr className="m-0 h-px w-full border-0 bg-[#e5e7eb]" />
      <div className="flex flex-col gap-3">
        <div className="hidden gap-4 rounded-md bg-[#fafafa] text-xs font-semibold leading-[18px] text-[#717680] sm:flex">
          <span className="w-[500px] px-5 py-3">Name</span>
          <span className="w-[200px] px-5 py-3">Relationship</span>
          <span className="flex-1 px-5 py-3">Age</span>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
          <div className="sm:w-[500px]">
            <Input size="md" aria-label="Name" placeholder="Enter name" value={occupant.name} onChange={(e) => onChange({ ...occupant, name: e.target.value })} />
          </div>
          <div className="sm:w-[200px]">
            <Input
              size="md"
              aria-label="Relationship"
              placeholder="Enter relationship"
              value={occupant.relationship}
              onChange={(e) => onChange({ ...occupant, relationship: e.target.value })}
            />
          </div>
          <div className="sm:flex-1">
            <Input
              size="md"
              aria-label="Age"
              inputMode="numeric"
              placeholder="Enter age"
              value={occupant.age}
              onChange={(e) => onChange({ ...occupant, age: e.target.value.replace(/\D/g, "").slice(0, 3) })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function update<T>(list: T[], index: number, item: T) {
  return list.map((x, i) => (i === index ? item : x));
}

export default function HouseholdStep({ draft, patch }: { draft: TisDraft; patch: Patch }) {
  const groupId = useId();

  return (
    <div className="flex flex-col gap-8">
      {/* Occupants and pets */}
      <section className="flex flex-col gap-4">
        <SectionTitle>Occupants and Pets</SectionTitle>
        {draft.occupants.map((o, i) => (
          <OccupantCard
            key={i}
            index={i}
            occupant={o}
            onChange={(next) => patch({ occupants: update(draft.occupants, i, next) })}
            onRemove={draft.occupants.length > 1 ? () => patch({ occupants: draft.occupants.filter((_, j) => j !== i) }) : undefined}
          />
        ))}
        <button
          type="button"
          onClick={() => patch({ occupants: [...draft.occupants, { name: "", relationship: "", age: "" }] })}
          className={`${primaryBtn} w-fit`}
        >
          <img src={plusWhite} alt="" width={20} height={20} className="block size-5" />
          Add Occupant
        </button>

        <div className="flex flex-col gap-5 pt-4">
          <div className="flex flex-col gap-1.5">
            <Label required>Do you have any Pets?</Label>
            <YesNo name={`${groupId}-pets`} label="Do you have any pets?" value={draft.hasPets} onChange={(v) => patch({ hasPets: v })} />
          </div>
          {draft.hasPets && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Breed" required>
                <Input size="md" aria-label="Breed" placeholder="e.g. Shih Tzu" value={draft.breed} onChange={(e) => patch({ breed: e.target.value })} />
              </Field>
              <Field label="Number of Pets" required>
                <Select size="md" aria-label="Number of Pets" placeholder="Select one" options={PET_COUNTS} value={draft.petCount} onChange={(v) => patch({ petCount: v })} />
              </Field>
            </div>
          )}
        </div>
      </section>

      {divider}

      {/* Domestic helper / driver */}
      <section className="flex flex-col gap-3">
        <SectionTitle>Domestic Helper / Driver</SectionTitle>
        {draft.helpers.map((h: Helper, i) => (
          <div key={i} className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2">
            <Field label={draft.helpers.length > 1 ? `Position (#${i + 1})` : "Position"} required>
              <Select
                size="md"
                aria-label={`Position ${i + 1}`}
                placeholder="Select one"
                options={POSITIONS}
                value={h.position}
                onChange={(v) => patch({ helpers: update(draft.helpers, i, { ...h, position: v }) })}
              />
            </Field>
            <div className="flex items-end justify-between gap-3">
              <div className="flex flex-col gap-1.5">
                <Label required>Stays In?</Label>
                <div className="flex h-10 items-center">
                  <YesNo
                    name={`${groupId}-stays-${i}`}
                    label={`Does helper ${i + 1} stay in?`}
                    value={h.staysIn}
                    onChange={(v) => patch({ helpers: update(draft.helpers, i, { ...h, staysIn: v }) })}
                  />
                </div>
              </div>
              {draft.helpers.length > 1 && (
                <button
                  type="button"
                  aria-label={`Remove helper ${i + 1}`}
                  onClick={() => patch({ helpers: draft.helpers.filter((_, j) => j !== i) })}
                  className="flex cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-2 hover:bg-[#fef3f2]"
                >
                  <img src={trashIcon} alt="" width={20} height={20} className="block size-5" />
                </button>
              )}
            </div>
          </div>
        ))}
        <button type="button" onClick={() => patch({ helpers: [...draft.helpers, { position: "", staysIn: true }] })} className={`${tertiaryBtn} w-fit px-0`}>
          <img src={plusBrand} alt="" width={20} height={20} className="block size-5" />
          Add Helper / Driver
        </button>
      </section>

      {divider}

      {/* Vehicles */}
      <section className="flex flex-col gap-3">
        <SectionTitle>Vehicles</SectionTitle>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <Field label="Total Vehicles" required>
            <Select size="md" aria-label="Total Vehicles" placeholder="Select one" options={VEHICLE_COUNTS} value={draft.vehicleCount} onChange={(v) => patch({ vehicleCount: v })} />
          </Field>
          <Field label="Plate Numbers" required={draft.vehicleCount !== "0"}>
            <Input
              size="md"
              aria-label="Plate Numbers"
              placeholder="e.g. ABC 1234, XYZ 5678"
              disabled={draft.vehicleCount === "0"}
              value={draft.plates}
              onChange={(e) => patch({ plates: e.target.value })}
            />
          </Field>
        </div>
      </section>

      {divider}

      {/* Emergency contacts */}
      <section className="flex flex-col gap-3">
        <SectionTitle sub="Choose someone other than your spouse or co-lessee.">Emergency Contact</SectionTitle>
        {draft.contacts.map((c: EmergencyContact, i) => (
          <div key={i} className="grid grid-cols-1 items-start gap-5 sm:grid-cols-3">
            <Field label="Full Name" required hint="Name (not the spouse or co-lessee)">
              <Input
                size="md"
                aria-label={`Emergency contact ${i + 1} full name`}
                placeholder="e.g. Juan Dela Cruz"
                value={c.name}
                onChange={(e) => patch({ contacts: update(draft.contacts, i, { ...c, name: e.target.value }) })}
              />
            </Field>
            <Field label="Relationship">
              <Select
                size="md"
                aria-label={`Emergency contact ${i + 1} relationship`}
                placeholder="Select one"
                options={RELATIONSHIPS}
                value={c.relationship}
                onChange={(v) => patch({ contacts: update(draft.contacts, i, { ...c, relationship: v }) })}
              />
            </Field>
            <Field label="Contact Number" required>
              <div className="flex h-10 items-center gap-2 rounded-lg border border-solid border-[#d5d7da] bg-white px-3 shadow-[0_1px_1px_rgba(10,13,18,0.05)] focus-within:border-[#2b68e5]">
                <PhilippinesFlag />
                <span className="text-base leading-6 text-[#717680]">+63</span>
                <input
                  type="tel"
                  inputMode="tel"
                  aria-label={`Emergency contact ${i + 1} number`}
                  placeholder="912 345 6789"
                  value={c.phone}
                  onChange={(e) =>
                    patch({ contacts: update(draft.contacts, i, { ...c, phone: e.target.value.replace(/[^\d ]/g, "").slice(0, 13) }) })
                  }
                  className="min-w-0 flex-1 border-0 bg-transparent p-0 font-sans text-base leading-6 text-[#181d27] outline-none placeholder:text-[#717680]"
                />
              </div>
            </Field>
          </div>
        ))}
        <button
          type="button"
          onClick={() => patch({ contacts: [...draft.contacts, { name: "", relationship: "", phone: "" }] })}
          className={`${tertiaryBtn} w-fit px-0`}
        >
          <img src={plusBrand} alt="" width={20} height={20} className="block size-5" />
          Add Contact
        </button>
      </section>
    </div>
  );
}
