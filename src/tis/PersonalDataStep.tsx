import { useState } from "react";
import {
  AddEntryButton,
  BirthPlaceFields,
  ConfirmBox,
  ContactFields,
  Divider,
  EntryCard,
  Field,
  GRID_2,
  GRID_3,
  GroupPanel,
  IdUploadCard,
  NAME_FIELDS,
  OWNERSHIP_CATEGORIES,
  OccupationFields,
  PersonalDetailsFields,
  PresentAndHomeAddress,
  RadioGroup,
  SectionHeading,
  SelectField,
  SpouseInformation,
  TextArea,
  TextField,
  useEntryList,
} from "./blocks";

/**
 * TIS step 2, "Lessee Personal Data and Contact".
 * Figma: DMCI-SID-Portal, Customer Portal (Client), 163745:109411.
 */
export default function PersonalDataStep() {
  const [civilStatus, setCivilStatus] = useState<string>();
  const [ownership, setOwnership] = useState<string>();
  const [mailingAddress, setMailingAddress] = useState("home");
  const [mailingMethod, setMailingMethod] = useState("email");
  const coLessees = useEntryList(1);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <SectionHeading title="Personal Details" />
        <PersonalDetailsFields
          fields={[...NAME_FIELDS, "dob", "religion", "civilStatus", "nationality", "citizenship", "gender"]}
          civilStatus={civilStatus}
          onCivilStatusChange={setCivilStatus}
          nationalityHint
        />
      </div>
      <Divider />

      <div className="flex flex-col gap-3">
        <SectionHeading title="Birth Place Information" />
        <BirthPlaceFields />
      </div>
      <Divider />

      <div className="flex flex-col gap-3">
        <SectionHeading title="Contact Information" />
        <ContactFields />
      </div>
      <Divider />

      <PresentAndHomeAddress />
      <Divider />

      <div className="flex flex-col gap-3">
        <SectionHeading title="Home Ownership" />
        <div className={GRID_3}>
          <SelectField label="Ownership Category" required options={OWNERSHIP_CATEGORIES} value={ownership} onChange={setOwnership} />
          <TextField label="Length of Stay (In year)" required type="number" min={0} placeholder="Enter number of year/s" />
        </div>
      </div>
      <Divider />

      <OccupationFields subject="client" />
      <Divider />

      <div className="flex flex-col gap-5">
        <SectionHeading title="Preferred Mailing Address" />
        <div className={GRID_2}>
          <Field label="Preferred Mailing Address" required>
            <RadioGroup
              label="Preferred mailing address"
              className="mt-1.5 max-w-[320px] gap-x-11"
              options={[
                { label: "Home Address", value: "home" },
                { label: "Office Address", value: "office" },
                { label: "Present Address for Buyers Abroad", value: "abroad" },
              ]}
              value={mailingAddress}
              onChange={setMailingAddress}
            />
          </Field>
          <Field label="Preferred Mailing Method" required>
            <RadioGroup
              label="Preferred mailing method"
              className="mt-1.5"
              options={[
                { label: "Email", value: "email" },
                { label: "Courier", value: "courier" },
              ]}
              value={mailingMethod}
              onChange={setMailingMethod}
            />
          </Field>
        </div>
        <Field label="Special Mailing instruction">
          <TextArea aria-label="Special mailing instruction" placeholder="Write instructions..." />
        </Field>
      </div>
      <Divider />

      {civilStatus === "Married" && (
        <>
          <SpouseInformation />
          <Divider />
        </>
      )}

      <GroupPanel title="Co-lessee Information">
        {coLessees.ids.map((id, i) => (
          <EntryCard key={id} title={`Co-lessee #${i + 1}`} onRemove={() => coLessees.remove(id)}>
            <CoLesseeFields index={i + 1} />
          </EntryCard>
        ))}
        <AddEntryButton label={coLessees.ids.length > 0 ? "Additional lessee" : "Add Co-lessee"} onClick={coLessees.add} />
        {coLessees.ids.length > 0 && <ConfirmBox label="I confirm that all co-lessee details provided are accurate." />}
      </GroupPanel>
    </div>
  );
}

/** One co-lessee: the lessee's sections, with the spouse block when married. */
function CoLesseeFields({ index }: { index: number }) {
  const [civilStatus, setCivilStatus] = useState<string>();
  return (
    <>
      <div className="flex flex-col gap-3">
        <SectionHeading title="Personal Details" size="md" />
        <PersonalDetailsFields
          fields={[...NAME_FIELDS, "dob", "religion", "nationality", "citizenship", "civilStatus", "gender"]}
          optional={["civilStatus", "gender"]}
          civilStatus={civilStatus}
          onCivilStatusChange={setCivilStatus}
        />
      </div>
      <IdUploadCard title={`Co-lessee #${index} ID (Front Side)`} />
      <div className="flex flex-col gap-3">
        <SectionHeading title="Birth Place Information" size="md" />
        <BirthPlaceFields />
      </div>
      <div className="flex flex-col gap-3">
        <SectionHeading title="Contact Information" size="md" />
        <ContactFields />
      </div>
      <PresentAndHomeAddress headingSize="md" />
      <Divider />
      <OccupationFields subject="client" />
      {civilStatus === "Married" && (
        <>
          <Divider />
          <SpouseInformation onWhiteCard />
        </>
      )}
    </>
  );
}
