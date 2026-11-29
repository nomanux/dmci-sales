import { useState, type ReactNode } from "react";
import Checkbox from "@/Checkbox";
import { PolicyText } from "./PrivacyPage";
import type { TisDraft } from "./tisData";
import arrowSquareRight from "../assets/icons/arrow-square-right.svg";
import chevronDown from "../assets/icons/chevron-down-20.svg";
import usersIcon from "../assets/icons/users-02.svg";
import sampleId from "../assets/review-sample-id.png";

/**
 * TIS step 5: read-only summary with Edit per section, then confirm and submit.
 * Figma: DMCI-SID-Portal, "Review & Submit" 163747:135723.
 *
 * The personal, spouse and co-lessee sections come from the reused
 * RepresentativeDetailsStepV4, which keeps its answers internally, so they
 * show the Figma sample values for now. Identity and household use the
 * client's real answers.
 */

export type Rows = [string, string][];

export const PERSONAL: Record<string, Rows> = {
  "Personal Details": [
    ["Prefix", "Mr"],
    ["First Name", "JOHN"],
    ["Middle Name", "RANSON"],
    ["Last Name", "DOE"],
    ["Suffix", "Jr."],
    ["Date Of Birth", "08/12/1996"],
    ["Religion", "Filipino"],
    ["Nationality", "Filipino"],
    ["Civil Status", "Single"],
    ["Citizenship", "American"],
    ["Gender", "Female"],
  ],
  "Birth Place Information": [
    ["Country", "Philippines"],
    ["State/Province", "Metro Manila (NCR)"],
    ["City/Municipality", "Quezon Paoloo"],
  ],
  "Contact Information": [
    ["Email Address 1", "dr.alvarez@email.com"],
    ["Email Address 2", "luna.nova@email.com"],
    ["Mobile Number 1", "+1-555-984-3485"],
    ["Mobile Number 2", "+1-555-349-2938"],
    ["Landline", "555-234-2345"],
  ],
  "Present Address": [
    ["Country", "Philippines"],
    ["State/Province", "Metro Manila (NCR)"],
    ["City/Municipality", "Quezon Paoloo"],
    ["Barangay", "Filipino"],
    ["House No./Building/Street", "Quezon Paoloo"],
    ["Zip Code", "4565"],
  ],
  "Home Address": [
    ["Country", "Philippines"],
    ["State/Province", "Metro Manila (NCR)"],
    ["City/Municipality", "Quezon Paoloo"],
    ["Barangay", "Filipino"],
    ["House No./Building/Street", "-"],
    ["Zip Code", "4565"],
  ],
  "Home Ownership": [
    ["Ownership Category", "Philippines"],
    ["Length of Stay (In Year)", "1 year"],
  ],
};

const OCCUPATION: Rows = [
  ["Selected Occupation", "Test Value"],
  ["TIN Number", "6546465465465"],
];
const BUSINESS: Rows = [
  ["Employer/Practice/Business Name", "Philippines"],
  ["Job Title", "Metro Manila (NCR)"],
  ["Industry/Sector", "Information Technology"],
  ["Base of Occupation", "Remote"],
  ["Employee Salary/Income Bracket", "$80,000 - $100,000"],
  ["Length of Work (In year)", "2 years"],
  ["Level of Designation", "Associate"],
  ["Professional Practice", "Quezon Paoloo"],
];
const OFFICE: Rows = [
  ["Country", "Philippines"],
  ["State/Province", "Metro Manila (NCR)"],
  ["City/Municipality", "Quezon Paoloo"],
  ["Barangay", "-"],
  ["No./Floor/Room", "-"],
  ["Street", "-"],
  ["Zip Code", "5656"],
  ["Office Contact Number", "+1 (555) 000-0000"],
];
const MAILING: Rows = [
  ["Preferred Mailing Address Source", "Primary Buyer"],
  ["Preferred Mailing Address", "Home address"],
  ["Preferred Mailing Method", "Courier"],
];

export const SPOUSE: Record<string, Rows> = {
  "Personal Details": [
    ["Prefix", "Ms."],
    ["First Name", "ARYA"],
    ["Middle Name", "SAMANTHA"],
    ["Last Name", "STARK"],
    ["Suffix", "III"],
    ["Date of Birth", "02/29/1992"],
    ["Religion", "Cristian"],
    ["Nationality", "Philipino"],
    ["Citizenship", "American"],
    ["Gender", "Female"],
  ],
  "Birth place Information": PERSONAL["Birth Place Information"],
  "Contact Information": PERSONAL["Contact Information"],
};

export const CO_LESSEE: Record<string, Rows> = {
  "Personal Details": [
    ["Prefix", "Mr."],
    ["First Name", "JON"],
    ["Middle Name", "DAENERYS"],
    ["Last Name", "SNOW"],
    ["Suffix", "Sr."],
    ["Date of Birth", "03/15/1989"],
    ["Religion", "Targaryen"],
    ["Civil Status", "Single"],
    ["Nationality", "British"],
    ["Citizenship", "American"],
    ["Gender", "Male"],
  ],
  "Birth Place Information": PERSONAL["Birth Place Information"],
  "Contact Information": PERSONAL["Contact Information"],
  "Present Address": [...PERSONAL["Present Address"].slice(0, 4), ["House No./Building/Street", "Unit 23C, Sunrise Residences, Orion Street"], ["Zip Code", "4565"]],
  "Home Address": [...PERSONAL["Home Address"].slice(0, 4), ["House No./Building/Street", "Unit 23C, Sunrise Residences, Orion Street"], ["Zip Code", "4565"]],
};

export function EditButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={`Edit ${label}`}
      onClick={onClick}
      className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-solid border-[#07389d] bg-white px-3 text-sm font-semibold leading-5 text-[#052b78] shadow-[0_1px_2px_rgba(10,13,18,0.05)] hover:bg-[#f0f5ff]"
    >
      Edit
    </button>
  );
}

export function Box({ children }: { children: ReactNode }) {
  return <section className="flex flex-col gap-8 rounded-xl border border-solid border-[#e9eaeb] bg-[#f9fafb] p-5">{children}</section>;
}

export function BoxTitle({ title, onEdit }: { title: string; onEdit?: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <h2 className="m-0 text-xl font-semibold leading-[30px] text-[#07389d]">{title}</h2>
      {onEdit && <EditButton label={title} onClick={onEdit} />}
    </div>
  );
}

export function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start gap-2 py-0.5 text-sm leading-5">
      <dt className="w-[160px] shrink-0 font-semibold text-[#6b7280]">{label}</dt>
      <span aria-hidden className="font-semibold text-[#6b7280]">
        :
      </span>
      <dd className="m-0 min-w-0 break-words text-[#111827]">{value || "-"}</dd>
    </div>
  );
}

export function Grid({ rows, cols = 2 }: { rows: Rows; cols?: 2 | 3 }) {
  return (
    <dl className={`m-0 grid grid-cols-1 gap-x-4 gap-y-2 ${cols === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
      {rows.map(([k, v], i) => (
        <Row key={`${k}-${i}`} label={k} value={v} />
      ))}
    </dl>
  );
}

export function Sub({ title, children, image }: { title: string; children: ReactNode; image?: { label: string; src: string } }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="m-0 flex items-center gap-3 text-lg font-semibold leading-7 text-[#07389d]">
        <img src={arrowSquareRight} alt="" width={24} height={24} className="block size-6" />
        {title}
      </h3>
      {image ? (
        <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
          <div className="min-w-0 flex-1">{children}</div>
          <figure className="m-0 flex shrink-0 flex-col gap-2">
            <figcaption className="text-sm font-semibold leading-5 text-[#6b7280]">{image.label}:</figcaption>
            <span className="flex h-[100px] w-[144px] items-center overflow-hidden border-[0.75px] border-solid border-[#e5e7eb] bg-white px-1.5 py-1">
              <img src={image.src} alt={image.label} className="block h-full w-full object-contain" />
            </span>
          </figure>
        </div>
      ) : (
        children
      )}
    </div>
  );
}

function MinorTitle({ children }: { children: string }) {
  return <h4 className="m-0 pt-2 text-sm font-medium leading-5 text-[#07389d]">{children}</h4>;
}

export function PersonBlock({ data, idLabel, idSrc, withExtras }: { data: Record<string, Rows>; idLabel: string; idSrc: string; withExtras?: boolean }) {
  const entries = Object.entries(data);
  return (
    <>
      {entries.map(([title, rows], i) => (
        <Sub key={title} title={title} image={i === 0 ? { label: idLabel, src: idSrc } : undefined}>
          <Grid rows={rows} />
        </Sub>
      ))}
      <Sub title="Occupation Information">
        <Grid rows={OCCUPATION} />
        <MinorTitle>Business and Employment Information</MinorTitle>
        <Grid rows={BUSINESS} />
        <MinorTitle>Office Address Information</MinorTitle>
        <Grid rows={OFFICE} />
      </Sub>
      {withExtras && (
        <Sub title="Preferred Mailing Address">
          <Grid rows={MAILING} />
          <Row label="Special Mailing Instruction" value="Please send your correspondence to the following address: 123 Maple Street, Quezon Paoloo, Philippines." />
        </Sub>
      )}
    </>
  );
}

export function SpouseBand() {
  return <h3 className="m-0 rounded-md bg-[#d4e1fc] px-1.5 py-1 text-lg font-semibold leading-7 text-[#07389d]">Spouse information</h3>;
}

export function EntryTitle({ children }: { children: string }) {
  return <p className="m-0 text-sm font-semibold leading-5 text-[#07389d]">{children}</p>;
}

export default function ReviewStep({
  draft,
  onEdit,
  confirmed,
  onConfirm,
}: {
  draft: TisDraft;
  onEdit: (step: number) => void;
  confirmed: boolean;
  onConfirm: (v: boolean) => void;
}) {
  const [policyOpen, setPolicyOpen] = useState(false);
  const [coLesseeOpen, setCoLesseeOpen] = useState(true);
  const idSrc = draft.idPreview ?? sampleId;
  const occupants = draft.occupants.filter((o) => o.name || o.relationship || o.age);
  const helpers = draft.helpers.filter((h) => h.position);
  const contacts = draft.contacts.filter((c) => c.name || c.phone);

  return (
    <div className="flex flex-col gap-8">
      <Box>
        <BoxTitle title="Privacy Policy & Identity Verification" />
        <div className={`relative flex flex-col gap-4 overflow-hidden ${policyOpen ? "" : "max-h-[170px]"}`}>
          <PolicyText />
          {!policyOpen && <span aria-hidden className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#f9fafb]" />}
        </div>
        <button
          type="button"
          aria-expanded={policyOpen}
          onClick={() => setPolicyOpen((o) => !o)}
          className="-mt-4 w-fit cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold leading-5 text-[#052b78] hover:underline"
        >
          {policyOpen ? "See less" : "See more"}
        </button>
      </Box>

      <Box>
        <BoxTitle title="Lessee Personal Data and Contact" onEdit={() => onEdit(2)} />
        <PersonBlock data={PERSONAL} idLabel="ID" idSrc={idSrc} withExtras />
        <hr className="m-0 h-px w-full border-0 bg-[#e5e7eb]" />
        <SpouseBand />
        <PersonBlock data={SPOUSE} idLabel="Spouse ID" idSrc={sampleId} />
      </Box>

      <Box>
        <h2 className="m-0 flex items-center gap-2 text-base font-semibold leading-6 text-[#07389d]">
          <img src={usersIcon} alt="" width={20} height={20} className="block size-5" />
          Co-lessee Information
        </h2>
        <div className="-mt-4 flex flex-col gap-6 rounded-xl border border-solid border-[#e9eaeb] bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-base font-semibold leading-6 text-[#07389d]">Co-lessee #1</span>
              <EditButton label="Co-lessee #1" onClick={() => onEdit(2)} />
            </div>
            <button
              type="button"
              aria-label={coLesseeOpen ? "Collapse Co-lessee #1" : "Expand Co-lessee #1"}
              aria-expanded={coLesseeOpen}
              onClick={() => setCoLesseeOpen((o) => !o)}
              className="flex size-8 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent hover:bg-[#f9fafb]"
            >
              <img src={chevronDown} alt="" width={20} height={20} className={`block size-5 transition-transform ${coLesseeOpen ? "rotate-180" : ""}`} />
            </button>
          </div>
          {coLesseeOpen && (
            <>
              <hr className="m-0 h-px w-full border-0 bg-[#e5e7eb]" />
              <PersonBlock data={CO_LESSEE} idLabel="Co-lessee #1 ID" idSrc={sampleId} />
              <hr className="m-0 h-px w-full border-0 bg-[#e5e7eb]" />
              <SpouseBand />
              <PersonBlock data={SPOUSE} idLabel="Spouse ID" idSrc={sampleId} />
            </>
          )}
        </div>
      </Box>

      <Box>
        <BoxTitle title="Household and vehicles" onEdit={() => onEdit(4)} />
        <Sub title="Occupants and Pets">
          {occupants.length ? (
            occupants.map((o, i) => (
              <div key={i} className="flex flex-col gap-1">
                <EntryTitle>{`Occupant Entry #${i + 1}`}</EntryTitle>
                <Grid
                  cols={3}
                  rows={[
                    ["Full Name", o.name],
                    ["Relationship", o.relationship],
                    ["Age", o.age],
                  ]}
                />
              </div>
            ))
          ) : (
            <p className="m-0 text-sm leading-5 text-[#6b7280]">No other occupants.</p>
          )}
        </Sub>
        <Sub title="Pets Information">
          {draft.hasPets ? (
            <Grid
              rows={[
                ["Breed", draft.breed],
                ["Number Of Pets", draft.petCount],
              ]}
            />
          ) : (
            <p className="m-0 text-sm leading-5 text-[#6b7280]">No pets.</p>
          )}
        </Sub>
        <Sub title="Domestic Helper / Driver">
          {helpers.length ? (
            helpers.map((h, i) => (
              <div key={i} className="flex flex-col gap-1">
                <EntryTitle>{`Entry #${i + 1}`}</EntryTitle>
                <Grid
                  cols={3}
                  rows={[
                    ["Position Name", h.position],
                    ["Stays In", h.staysIn ? "Yes" : "No"],
                  ]}
                />
              </div>
            ))
          ) : (
            <p className="m-0 text-sm leading-5 text-[#6b7280]">None.</p>
          )}
        </Sub>
        <Sub title="Vehicles">
          <Grid
            cols={3}
            rows={[
              ["Total Count", draft.vehicleCount],
              ["Plate Numbers", draft.vehicleCount === "0" ? "None" : draft.plates],
            ]}
          />
        </Sub>
        <Sub title="Emergency Contact">
          {contacts.length ? (
            contacts.map((c, i) => (
              <div key={i} className="flex flex-col gap-1">
                <EntryTitle>{`Contact #${i + 1}`}</EntryTitle>
                <Grid
                  cols={3}
                  rows={[
                    ["Full Name", c.name],
                    ["Relationship", c.relationship],
                    ["Contact Number", c.phone ? `+63 ${c.phone}` : ""],
                  ]}
                />
              </div>
            ))
          ) : (
            <p className="m-0 text-sm leading-5 text-[#6b7280]">No emergency contact added.</p>
          )}
        </Sub>
      </Box>

      <label className="flex cursor-pointer items-center gap-2 px-1 py-2 text-sm font-medium leading-5 text-[#4b5563]">
        <Checkbox checked={confirmed} onChange={(e) => onConfirm(e.target.checked)} />
        I confirm that all information provided is accurate and complete to the best of my knowledge.
      </label>
    </div>
  );
}
