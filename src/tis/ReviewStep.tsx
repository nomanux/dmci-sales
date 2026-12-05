import { useId, useState, type ReactNode } from "react";
import Checkbox from "../Checkbox";
import { ChevronDownIcon } from "../icons";
import { PrivacyPolicyText } from "./PrivacyStep";
import usersIcon from "../reservation/assets/icons/users-02.svg";
import lesseeIdImg from "./assets/review-buyer-id.png";
import spouseIdImg from "./assets/review-spouse-id.png";
import coLesseeIdImg from "../assets/review-sample-passport.png";

/**
 * TIS step 5, "Review & Submit". Figma: DMCI-SID-Portal, 163747:135723.
 * Shows the Figma sample data in every section, like the CRF review.
 */

export type ReviewTarget = "personal" | "household";

type Row = [label: string, value: string];

const LESSEE: Row[] = [
  ["Prefix", "Mr"],
  ["First Name", "JOHN"],
  ["Middle Name", "RANSON"],
  ["Last Name", "DOE"],
  ["Suffix", "Jr."],
  ["Date of Birth", "08/12/1996"],
  ["Religion", "Catholic"],
  ["Nationality", "Filipino"],
  ["Civil Status", "Married"],
  ["Citizenship", "Filipino"],
  ["Gender", "Male"],
];
const SPOUSE: Row[] = [
  ["Prefix", "Ms."],
  ["First Name", "ARYA"],
  ["Middle Name", "SAMANTHA"],
  ["Last Name", "STARK"],
  ["Suffix", "III"],
  ["Date of Birth", "02/29/1992"],
  ["Religion", "Christian"],
  ["Nationality", "Filipino"],
  ["Citizenship", "Filipino"],
  ["Gender", "Female"],
];
const CO_LESSEE: Row[] = [
  ["Prefix", "Mr."],
  ["First Name", "JON"],
  ["Middle Name", "DAENERYS"],
  ["Last Name", "SNOW"],
  ["Suffix", "Sr."],
  ["Date of Birth", "03/15/1989"],
  ["Religion", "Catholic"],
  ["Civil Status", "Married"],
  ["Nationality", "British"],
  ["Citizenship", "American"],
  ["Gender", "Male"],
];
const BIRTH_PLACE: Row[] = [
  ["Country", "Philippines"],
  ["State/Province", "Metro Manila (NCR)"],
  ["City/Municipality", "Quezon City"],
];
const CONTACT: Row[] = [
  ["Email Address 1", "dr.alvarez@email.com"],
  ["Email Address 2", "luna.nova@email.com"],
  ["Mobile Number 1", "+63 917 984 3485"],
  ["Mobile Number 2", "+63 917 349 2938"],
  ["Landline", "(02) 8234 2345"],
];
const ADDRESS: Row[] = [
  ["Country", "Philippines"],
  ["State/Province", "Metro Manila (NCR)"],
  ["City/Municipality", "Quezon City"],
  ["Barangay", "Bagumbayan"],
  ["House No./Building/Street", "Unit 23C, Sunrise Residences, Orion Street"],
  ["Zip Code", "1110"],
];
const OWNERSHIP: Row[] = [
  ["Ownership Category", "Owned"],
  ["Length of Stay (In Year)", "1 year"],
];
const OCCUPATION: Row[] = [
  ["Selected Occupation", "Employed"],
  ["TIN Number", "654-646-546-000"],
];
const BUSINESS: Row[] = [
  ["Employer/Practice/Business Name", "Ayala Land Inc."],
  ["Job Title", "Project Manager"],
  ["Industry/Sector", "Information Technology"],
  ["Base of Occupation", "Local"],
  ["Employee Salary/Income Bracket", "₱60,000 – ₱99,999"],
  ["Length of Work (In year)", "2 years"],
  ["Level of Designation", "Supervisor"],
  ["Professional Practice", "Engineering"],
];
const OFFICE: Row[] = [
  ["Country", "Philippines"],
  ["State/Province", "Metro Manila (NCR)"],
  ["City/Municipality", "Makati City"],
  ["Barangay", "Bel-Air"],
  ["No./Floor/Room", "-"],
  ["Street", "-"],
  ["Zip Code", "1209"],
  ["Office Contact Number", "+63 2 8000 0000"],
];
const MAILING: Row[] = [
  ["Preferred Mailing Address", "Home Address"],
  ["Preferred Mailing Method", "Email"],
  ["Special Mailing instruction", "Please send your correspondence to the front desk."],
];

const OCCUPANTS = [
  ["Ranson Doe", "Cousin", "25"],
  ["Maria Doe", "Sister", "19"],
  ["Pedro Doe", "Father", "58"],
];
const HELPERS = [
  ["Domestic Helper", "Yes"],
  ["Driver", "No"],
];
const CONTACTS = [
  ["Ranson Doe", "Cousin", "+63 922 333 5555"],
  ["Jeorge Doe", "Father", "+63 922 333 5556"],
];

export default function ReviewStep({
  confirmed,
  onConfirmedChange,
  onEdit,
}: {
  confirmed: boolean;
  onConfirmedChange: (v: boolean) => void;
  onEdit: (target: ReviewTarget) => void;
}) {
  const confirmId = useId();
  return (
    <div className="flex flex-col gap-8">
      <PrivacySection />

      <Section title="Lessee Personal Data and Contact" onEdit={() => onEdit("personal")}>
        <PersonDetails title="Personal Details" rows={LESSEE} idLabel="ID:" idSrc={lesseeIdImg} />
        <Block title="Birth Place Information" rows={BIRTH_PLACE} />
        <Block title="Contact Information" rows={CONTACT} />
        <Block title="Present Address" rows={ADDRESS} />
        <Block title="Home Address" rows={ADDRESS} />
        <Block title="Home Ownership" rows={OWNERSHIP} />
        <Occupation />
        <Block title="Preferred Mailing Address" rows={MAILING} />
        <Spouse />
      </Section>

      <CoLesseeSection onEdit={() => onEdit("personal")} />

      <Section title="Household and vehicles" onEdit={() => onEdit("household")}>
        <SubSection title="Occupants and Pets">
          {OCCUPANTS.map(([name, relation, age], i) => (
            <Entry key={i} title={`Occupant Entry #${i + 1}`} rows={[["Full Name", name], ["Relationship", relation], ["Age", age]]} />
          ))}
        </SubSection>
        <Block title="Pets Information" rows={[["Breed", "Shih Tzu"], ["Number of Pets", "1"]]} />
        <SubSection title="Domestic Helper / Driver">
          {HELPERS.map(([position, stays], i) => (
            <Entry key={i} title={`Entry #${i + 1}`} rows={[["Position Name", position], ["Stays In", stays]]} />
          ))}
        </SubSection>
        <SubSection title="Vehicles">
          <Rows rows={[["Total Count", "2"], ["Plate Numbers", "ABC 1234, XYZ 5678"]]} cols={3} />
        </SubSection>
        <SubSection title="Emergency Contact">
          {CONTACTS.map(([name, relation, phone], i) => (
            <Entry key={i} title={`Contact #${i + 1}`} rows={[["Full Name", name], ["Relationship", relation], ["Contact Number", phone]]} />
          ))}
        </SubSection>
      </Section>

      <label htmlFor={confirmId} className="flex cursor-pointer items-start gap-2 px-1">
        <Checkbox id={confirmId} checked={confirmed} onChange={(e) => onConfirmedChange(e.target.checked)} className="mt-0.5" />
        <span className="text-sm font-medium leading-5 text-gray-600">
          I confirm that all information provided is accurate and complete to the best of my knowledge.
        </span>
      </label>
    </div>
  );
}

/* ---------- pieces ---------- */

function Occupation() {
  return (
    <>
      <Block title="Occupation Information" rows={OCCUPATION} />
      <Block title="Business and Employment Information" rows={BUSINESS} small />
      <Block title="Office Address Information" rows={OFFICE} small />
    </>
  );
}

function Spouse({ onWhite = false }: { onWhite?: boolean }) {
  return (
    <div className={`flex flex-col gap-5 rounded-xl border border-solid border-gray-200 p-4 md:p-5 ${onWhite ? "bg-gray-50" : "bg-white"}`}>
      <h3 className="m-0 text-lg font-semibold leading-7 text-brand-500">Spouse information</h3>
      <PersonDetails title="Personal Details" rows={SPOUSE} idLabel="Spouse ID:" idSrc={spouseIdImg} />
      <Block title="Birth Place Information" rows={BIRTH_PLACE} />
      <Block title="Contact Information" rows={CONTACT} />
      <Occupation />
    </div>
  );
}

function Section({ title, onEdit, children }: { title: string; onEdit?: () => void; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6 rounded-xl border border-solid border-gray-200 bg-gray-50 p-4 md:p-5">
      <div className="flex items-center gap-3">
        <h2 className="m-0 text-lg font-semibold leading-7 text-brand-500 md:text-xl md:leading-[30px]">{title}</h2>
        {onEdit && <EditButton onClick={onEdit} />}
      </div>
      {children}
    </section>
  );
}

function EditButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-solid border-brand-500 bg-white px-3.5 text-sm font-semibold leading-5 text-brand-700 shadow-[0_1px_2px_rgba(10,13,18,0.05),inset_0_0_0_1px_rgba(10,13,18,0.18),inset_0_-2px_0_rgba(10,13,18,0.05)] hover:bg-brand-25"
    >
      Edit
    </button>
  );
}

/** Figma's small square arrow icon in front of each block title. */
function ArrowSquare() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="block shrink-0 text-brand-500">
      <rect x="2.5" y="2.5" width="15" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.67" />
      <path d="M7 10h6m0 0-2.5-2.5M13 10l-2.5 2.5" stroke="currentColor" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SubSection({ title, small = false, children }: { title: string; small?: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className={`m-0 flex items-center gap-2 font-semibold text-brand-500 ${small ? "text-base leading-6" : "text-lg leading-7"}`}>
        <ArrowSquare />
        {title}
      </h3>
      {children}
    </div>
  );
}

function Block({ title, rows, small = false }: { title: string; rows: Row[]; small?: boolean }) {
  return (
    <SubSection title={title} small={small}>
      <Rows rows={rows} />
    </SubSection>
  );
}

/** "Label : value", Figma component "Preview Information". */
function Info({ label, value, labelWidth = "w-[128px]" }: { label: string; value: string; labelWidth?: string }) {
  return (
    <div className="flex min-w-0 items-start gap-2 py-0.5 text-sm leading-5">
      <span className={`${labelWidth} shrink-0 break-words font-medium text-gray-500`}>{label}</span>
      <span className="font-medium text-gray-500">:</span>
      <span className="min-w-0 break-words text-gray-900">{value}</span>
    </div>
  );
}

function Rows({ rows, cols = 2 }: { rows: Row[]; cols?: 2 | 3 }) {
  return (
    <div className={`grid grid-cols-1 gap-x-6 gap-y-2 ${cols === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
      {rows.map(([l, v]) => (
        <Info key={l} label={l} value={v} labelWidth={cols === 3 ? "w-[112px]" : "w-[152px]"} />
      ))}
    </div>
  );
}

/** Numbered entry, e.g. "Occupant Entry #1", values on one row. */
function Entry({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-semibold leading-5 text-brand-500">{title}</span>
      <Rows rows={rows} cols={3} />
    </div>
  );
}

/** Personal details in two columns, with the ID photo on the right. */
function PersonDetails({ title, rows, idLabel, idSrc }: { title: string; rows: Row[]; idLabel: string; idSrc: string }) {
  return (
    <SubSection title={title}>
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        <div className="min-w-0 flex-1">
          <Rows rows={rows} />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium leading-5 text-gray-500">{idLabel}</span>
          <div className="flex h-[100px] w-[144px] items-center border-[0.627px] border-solid border-gray-200 bg-white px-[5px] py-1">
            <img src={idSrc} alt={idLabel.replace(":", "")} className="block h-full w-full object-contain" />
          </div>
        </div>
      </div>
    </SubSection>
  );
}

function PrivacySection() {
  const [open, setOpen] = useState(false);
  return (
    <Section title="Privacy Policy & Identity Verification">
      <div className={`-mt-1 flex flex-col gap-4 overflow-hidden text-base leading-6 text-gray-600 ${open ? "" : "h-[166px]"}`}>
        <PrivacyPolicyText />
      </div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="-mt-3 w-fit cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold leading-5 text-brand-700 hover:underline"
      >
        {open ? "See less" : "See more"}
      </button>
    </Section>
  );
}

function CoLesseeSection({ onEdit }: { onEdit: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-solid border-gray-200 bg-gray-50 p-4 md:p-5">
      <h2 className="m-0 flex items-center gap-3 text-lg font-semibold leading-7 text-brand-500">
        <img src={usersIcon} alt="" width={24} height={24} className="block size-6" />
        Co-lessee Information
      </h2>
      <div className="flex flex-col gap-6 rounded-xl border border-solid border-gray-200 bg-white px-4 py-4 md:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex flex-1 items-center gap-3">
            <h3 className="m-0 text-base font-semibold leading-6 text-brand-500">Co-lessee #1</h3>
            <EditButton onClick={onEdit} />
          </div>
          <button
            type="button"
            aria-label={open ? "Collapse Co-lessee #1" : "Expand Co-lessee #1"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="grid size-9 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-brand-700 hover:bg-gray-50"
          >
            <ChevronDownIcon className={`size-5 transition-transform ${open ? "" : "-rotate-90"}`} />
          </button>
        </div>
        {open && (
          <>
            <hr className="m-0 -mt-2 border-0 border-t border-solid border-gray-200" />
            <PersonDetails title="Personal Details" rows={CO_LESSEE} idLabel="Co-lessee #1 ID:" idSrc={coLesseeIdImg} />
            <Block title="Birth Place Information" rows={BIRTH_PLACE} />
            <Block title="Contact Information" rows={CONTACT} />
            <Block title="Present Address" rows={ADDRESS} />
            <Block title="Home Address" rows={ADDRESS} />
            <Occupation />
            <Spouse onWhite />
          </>
        )}
      </div>
    </section>
  );
}
