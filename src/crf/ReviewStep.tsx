import { useId, useState, type ReactNode } from "react";
import Checkbox from "../Checkbox";
import { CheckIcon, ChevronDownIcon } from "../icons";
import { PrivacyPolicyText } from "./PrivacyStep";
import usersIcon from "../reservation/assets/icons/users-02.svg";
import buyerIdImg from "./assets/review-buyer-id.png";
import spouseIdImg from "./assets/review-spouse-id.png";
import coBuyerIdImg from "../assets/review-sample-passport.png";

/**
 * Step 6, Figma 175307:198885 "Review & Submit (Web)".
 * Dummy content: every section shows the Figma sample data, with no conditions
 * (spouse, co-buyer and inquiry blocks always show).
 */

export type ReviewTarget = "personal" | "additional" | "inquiry";

type Row = [label: string, value: string];

const BUYER_LEFT: Row[] = [
  ["Prefix", "Mr"],
  ["Middle Name", "Ranson"],
  ["Suffix", "Jr."],
  ["Date of Birth", "08/12/1996"],
];
const BUYER_RIGHT: Row[] = [
  ["First Name", "John"],
  ["Last Name", "Doe"],
  ["Email Address", "demomail@email.com"],
];

// Additional information: two per row in a three-column grid, as in Figma.
const ADDITIONAL_ROWS: Row[][] = [
  [["Gender", "Male"], ["Civil status", "Married"]],
  [["Nationality", "Filipino"], ["Mobile", "+63 917 1234567"]],
  [["Landline", "(02) 8988-1000"]],
  [["Country", "Philippines"], ["State/ Province/ Region", "Metro Manila (NCR)"]],
  [["City/ Municipality", "Quezon Paolo"], ["Barangay", "Enter barangay"]],
];
const ADDRESS: Row = ["House No./ Building/ Street", "Unit 12B, 3rd Floor, ABC Building, 123 Rizal Avenue"];

const SPOUSE_LEFT: Row[] = [
  ["Prefix", "Mrs"],
  ["Middle Name", "Grace"],
  ["Suffix", "Jr."],
  ["Nationality", "Filipino"],
];
const SPOUSE_RIGHT: Row[] = [
  ["First Name", "Mary"],
  ["Last Name", "Reyes"],
  ["Date of Birth", "08/12/1996"],
];

const CO_BUYER_LEFT: Row[] = [
  ["Prefix", "Mr"],
  ["Middle Name", "Ranson"],
  ["Suffix", "Jr."],
  ["Date of Birth", "08/12/1996"],
  ["Nationality", "Filipino"],
];
const CO_BUYER_RIGHT: Row[] = [
  ["First Name", "John"],
  ["Last Name", "Doe"],
  ["Email Address", "demomail@email.com"],
  ["Mobile", "+63 917 1234567"],
  ["Civil status", "Married"],
];

const LEARNED_FROM = ["Other Sources (Social media)", "Referral: Homeowner", "Other Sources"];
const LOCATIONS = ["Demo Location 01", "Demo Location 02", "Demo Location 03"];
const PROPERTIES = ["Demo Property 01", "Demo Property 02", "Demo Property 03"];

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

      <Section title="Personal Information(Adult)" onEdit={() => onEdit("personal")}>
        <PersonBlock left={BUYER_LEFT} right={BUYER_RIGHT} idLabel="Buyer ID:" idSrc={buyerIdImg} />
      </Section>

      <Section title="Additional Personal Information" onEdit={() => onEdit("additional")}>
        <div className="flex flex-col gap-2">
          <div className="flex items-start gap-0.5 text-sm leading-5">
            <span className="w-[100px] shrink-0 font-semibold text-gray-500">Account Type</span>
            <span className="font-semibold text-gray-500">:</span>
            <span className="flex min-w-0 flex-1 flex-col pl-1.5">
              <span className="font-semibold text-gray-900">Private Individual (Adult)</span>
              <span className="text-gray-500">I am a private individual OR a representative of a private partnership.</span>
            </span>
          </div>
          {ADDITIONAL_ROWS.map((row) => (
            <div key={row[0][0]} className="grid grid-cols-1 gap-x-4 gap-y-2 md:grid-cols-3">
              {row.map(([l, v]) => (
                <Info key={l} label={l} value={v} />
              ))}
            </div>
          ))}
          <Info label={ADDRESS[0]} value={ADDRESS[1]} />
        </div>
        <div className="flex flex-col gap-4 pt-5">
          <h3 className="m-0 truncate text-base font-semibold leading-6 text-brand-500">Spouse information</h3>
          <PersonBlock left={SPOUSE_LEFT} right={SPOUSE_RIGHT} idLabel="Spouse ID:" idSrc={spouseIdImg} />
        </div>
      </Section>

      <CoBuyerSection onEdit={() => onEdit("additional")} />

      <Section title="Inquiry Details" onEdit={() => onEdit("inquiry")}>
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-medium leading-6 text-brand-500">I inquired through:</span>
            <Ticked>Agent/ Broker</Ticked>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-base font-medium leading-6 text-brand-500">I learned about the DMCI Homes property from:</span>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {LEARNED_FROM.map((s) => (
                <Ticked key={s}>{s}</Ticked>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-base font-medium leading-6 text-brand-500">Selected locations and properties you are interested in :</span>
            <TagRow label="Location" tags={LOCATIONS} />
            <TagRow label="Property" tags={PROPERTIES} />
          </div>
        </div>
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

function Section({ title, onEdit, children }: { title: string; onEdit?: () => void; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5 rounded-xl border border-solid border-gray-200 bg-gray-50 p-5">
      <div className="flex items-center gap-3">
        <h2 className="m-0 text-xl font-semibold leading-[30px] text-brand-500">{title}</h2>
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

/** "Label : value", Figma component "Preview Information". */
function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-start gap-2 py-0.5 text-sm leading-5">
      <span className="w-[100px] shrink-0 break-words font-semibold text-gray-500">{label}</span>
      <span className="font-semibold text-gray-500">:</span>
      <span className="min-w-0 break-words text-gray-900">
        {value}
      </span>
    </div>
  );
}

/** Two columns of details and the ID photo on the right. */
function PersonBlock({ left, right, idLabel, idSrc }: { left: Row[]; right: Row[]; idLabel: string; idSrc: string }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {left.map(([l, v]) => (
          <Info key={l} label={l} value={v} />
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {right.map(([l, v]) => (
          <Info key={l} label={l} value={v} />
        ))}
      </div>
      <div className="flex flex-1 md:justify-end">
        <IdPhoto label={idLabel} src={idSrc} />
      </div>
    </div>
  );
}

function IdPhoto({ label, src }: { label: string; src: string }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold leading-5 text-gray-500">{label}</span>
      <div className="flex h-[100px] w-[144px] items-center border-[0.627px] border-solid border-gray-200 bg-white px-[5px] py-1">
        <img src={src} alt={label.replace(":", "")} className="block h-full w-full object-contain" />
      </div>
    </div>
  );
}

function PrivacySection() {
  const [open, setOpen] = useState(false);
  return (
    <Section title="Privacy Policy & Identity Verification">
      <div className={`flex flex-col gap-4 overflow-hidden text-base leading-6 text-gray-600 ${open ? "" : "h-[166px]"}`}>
        <PrivacyPolicyText />
      </div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="-mt-1 w-fit cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold leading-5 text-brand-700 hover:underline"
      >
        {open ? "See less" : "See more"}
      </button>
    </Section>
  );
}

function CoBuyerSection({ onEdit }: { onEdit: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="flex flex-col gap-2.5 rounded-xl bg-gray-50 p-5">
      <h2 className="m-0 flex items-center gap-3 pb-4 text-lg font-semibold leading-7 text-brand-500">
        <img src={usersIcon} alt="" width={24} height={24} className="block size-6" />
        Co-Buyer Information
      </h2>
      <div className="flex flex-col gap-6 rounded-xl border border-solid border-gray-200 bg-white px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex flex-1 items-center gap-3">
            <h3 className="m-0 text-base font-semibold leading-6 text-brand-500">Co-Buyer #1</h3>
            <EditButton onClick={onEdit} />
          </div>
          <button
            type="button"
            aria-label={open ? "Collapse Co-Buyer #1" : "Expand Co-Buyer #1"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="grid size-9 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-gray-500 hover:bg-gray-50"
          >
            <ChevronDownIcon className={`size-5 transition-transform ${open ? "" : "-rotate-90"}`} />
          </button>
        </div>
        {open && (
          <>
            <hr className="m-0 -mt-2 border-0 border-t border-solid border-gray-200" />
            <PersonBlock left={CO_BUYER_LEFT} right={CO_BUYER_RIGHT} idLabel="Co-Buyer ID:" idSrc={coBuyerIdImg} />
            <div className="flex flex-col gap-4">
              <h4 className="m-0 truncate text-base font-semibold leading-6 text-brand-500">Spouse information</h4>
              <PersonBlock left={SPOUSE_LEFT} right={SPOUSE_RIGHT} idLabel="Spouse ID:" idSrc={spouseIdImg} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/** Read-only ticked checkbox with its label. */
function Ticked({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-start gap-2">
      <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded border border-solid border-gray-300 bg-[#fafafa] text-gray-400">
        <CheckIcon className="size-3" />
      </span>
      <span className="text-sm font-medium leading-5 text-gray-700">{children}</span>
    </span>
  );
}

function TagRow({ label, tags }: { label: string; tags: string[] }) {
  return (
    <div className="flex items-center gap-0.5 text-sm leading-5">
      <span className="w-[100px] shrink-0 font-semibold text-gray-500">{label}</span>
      <span className="font-semibold text-gray-500">:</span>
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2 pl-1.5">
        {tags.map((t) => (
          <span key={t} className="rounded-md border border-solid border-gray-300 bg-white px-2 py-[3px] text-xs font-medium leading-[18px] text-gray-900">
            {t}
          </span>
        ))}
      </span>
    </div>
  );
}
