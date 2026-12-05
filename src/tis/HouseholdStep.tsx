import { useState } from "react";
import Input from "../Input";
import { PlusIcon } from "../icons";
import { trashIconUrl } from "../assets/figmaAssets";
import {
  AddEntryButton,
  Divider,
  Field,
  GRID_2,
  GRID_3,
  PhoneField,
  RadioGroup,
  SectionHeading,
  SelectField,
  TextField,
  toOptions,
  useEntryList,
} from "./blocks";

/**
 * TIS step 4, "Household and vehicles": who lives in the unit, pets, helpers,
 * vehicles and emergency contacts.
 * Figma: DMCI-SID-Portal, Customer Portal (Client), 163745:117097.
 */

const PET_COUNTS = toOptions("1", "2", "3", "4", "5 or more");
const HELPER_POSITIONS = toOptions("Domestic Helper", "Driver", "Caregiver", "Nanny", "Other");
const VEHICLE_COUNTS = toOptions("0", "1", "2", "3", "4 or more");
const RELATIONSHIPS = toOptions("Parent", "Sibling", "Child", "Relative", "Cousin", "Friend", "Other");
const YES_NO = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
];

export default function HouseholdStep() {
  const occupants = useEntryList(1);
  const contacts = useEntryList(1);
  const [hasPets, setHasPets] = useState("yes");
  const [staysIn, setStaysIn] = useState("yes");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <SectionHeading title="Occupants and Pets" />
        {occupants.ids.map((id, i) => (
          <OccupantCard key={id} index={i + 1} onRemove={occupants.ids.length > 1 ? () => occupants.remove(id) : undefined} />
        ))}
        <AddEntryButton label="Add Occupant" onClick={occupants.add} />

        <Field label="Do you have any Pets?" required className="pt-2">
          <RadioGroup label="Do you have any pets?" className="mt-1" options={YES_NO} value={hasPets} onChange={setHasPets} />
        </Field>
        {hasPets === "yes" && (
          <div className={GRID_2}>
            <TextField label="Breed" required placeholder="e.g. Shih Tzu" />
            <SelectField label="Number of Pets" required options={PET_COUNTS} placeholder="Select one" />
          </div>
        )}
      </div>
      <Divider />

      <div className="flex flex-col gap-3">
        <SectionHeading title="Domestic Helper / Driver" />
        <div className={GRID_2}>
          <SelectField label="Position" required options={HELPER_POSITIONS} placeholder="Select one" />
          <Field label="Stays In?" required>
            <RadioGroup label="Stays in?" className="mt-1.5" options={YES_NO} value={staysIn} onChange={setStaysIn} />
          </Field>
        </div>
      </div>
      <Divider />

      <div className="flex flex-col gap-3">
        <SectionHeading title="Vehicles" />
        <div className="grid grid-cols-1 items-start gap-x-5 gap-y-3 md:grid-cols-[1fr_2fr]">
          <SelectField label="Total Vehicles" required options={VEHICLE_COUNTS} placeholder="Select one" />
          <TextField label="Plate Numbers" required placeholder="e.g. ABC 1234, XYZ 5678" />
        </div>
      </div>
      <Divider />

      <div className="flex flex-col gap-3">
        <SectionHeading title="Emergency Contact" description="Choose someone other than your spouse or co-lessee." />
        {contacts.ids.map((id, i) => (
          <div key={id} className="flex flex-col gap-2">
            {contacts.ids.length > 1 && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold leading-5 text-brand-500">Contact #{i + 1}</span>
                <RemoveButton label={`Remove contact #${i + 1}`} onClick={() => contacts.remove(id)} />
              </div>
            )}
            <div className={GRID_3}>
              <TextField label="Full Name" required placeholder="e.g. Juan Dela Cruz" hint="Name (not the spouse or co-lessee)" />
              <SelectField label="Relationship" options={RELATIONSHIPS} placeholder="Select one" />
              <PhoneField label="Contact Number" required />
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={contacts.add}
          className="inline-flex w-fit cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-sm font-semibold leading-5 text-brand-500 hover:underline"
        >
          <PlusIcon className="size-4" />
          Add Contact
        </button>
      </div>
    </div>
  );
}

/** "Occupant Entry #n": name, relationship and age on one row. */
function OccupantCard({ index, onRemove }: { index: number; onRemove?: () => void }) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-solid border-gray-200 bg-white px-3 py-4 md:px-4">
      <div className="flex items-center justify-between gap-3 border-0 border-b border-solid border-gray-200 pb-3">
        <h4 className="m-0 text-sm font-semibold leading-5 text-brand-500">Occupant Entry #{index}</h4>
        {onRemove && <RemoveButton label={`Remove occupant entry #${index}`} onClick={onRemove} />}
      </div>
      {/* Desktop: a gray header row over the inputs, as in Figma. Phones: a label per input. */}
      <div className="hidden grid-cols-[2fr_1fr_1fr] gap-2 rounded-lg bg-gray-50 px-3 py-2.5 text-xs font-medium leading-[18px] text-gray-500 md:grid">
        <span>Name</span>
        <span>Relationship</span>
        <span>Age</span>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[2fr_1fr_1fr] md:gap-2">
        <OccupantInput label="Name" placeholder="Enter name" />
        <OccupantInput label="Relationship" placeholder="Enter relationship" />
        <OccupantInput label="Age" placeholder="Enter age" type="number" />
      </div>
    </div>
  );
}

function OccupantInput({ label, placeholder, type = "text" }: { label: string; placeholder: string; type?: string }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-sm font-medium leading-5 text-gray-700 md:sr-only">{label}</span>
      <Input size="sm" type={type} min={type === "number" ? 0 : undefined} placeholder={placeholder} aria-label={label} />
    </label>
  );
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-8 cursor-pointer place-items-center rounded-md border-0 bg-transparent hover:bg-error-50"
    >
      <img src={trashIconUrl} alt="" width={20} height={20} />
    </button>
  );
}
