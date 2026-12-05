// Review & Submit, laid out as Figma 175216:181478 (grey section cards, "Label : value" rows).
import { useEffect, useState, type ReactNode } from "react";
import Checkbox from "./Checkbox";
import StepHeaderV3 from "./StepHeaderV3";
import { TaskDone01Icon } from "hugeicons-react";
import "./RepresentativeDetailsStepV3.css";
import { ChevronDownIcon, ChevronUpIcon } from "./icons";
import { AGREEMENTS as TERMS_AGREEMENTS, TermsAgreementText } from "./TermsStep";
import { PRIVACY_AGREEMENT, PrivacyPolicyText } from "./DataPrivacyStep";
import { CONSENTS, ConsentPolicyText } from "./ConsentStep";
import {
  arrowSquareRightIconUrl,
  coBuyerIconUrl,
  reviewSampleIdUrl,
  reviewSamplePassportUrl,
  reviewSampleSelfieUrl,
} from "./assets/figmaAssets";
import { RESERVATION_DETAILS } from "./reservation/apply/LeasingPropertyStep";
import { TIS_LESSEE, usDate } from "./reservation/apply/tisLessee";

/**
 * Step 8 of the CRF track — "Review & Submit".
 * Source: Figma file NcMe5sSgPs65q3Ed2rV1Kv, node 167635:167900.
 *
 * A read-only summary of steps 1–7 with an Edit button per section (jumps
 * back to that step). The steps don't share form state yet, so every value
 * below is SAMPLE data shaped like the real form — swap the constants for
 * the collected answers once the track has a shared store. The final
 * confirmation checkbox gates the shell's Submit button.
 */

type Pair = [label: string, value: ReactNode];

/* ------------------------------------------------------------------ */
/* Sample data (replace with the real answers from steps 1–7)          */
/* ------------------------------------------------------------------ */

const BUYER_PROPERTY: Pair[] = [
  ["Buyer Type", "Primary buyer"],
  ["Buyer Classification", "New Buyer"],
  ["Control Number (RA No.)", "16B/A"],
  ["Date of Reservation", "08/12/1996"],
  ["Property Name", "Alta Vista De Boracay"],
  ["Unit / Lot No./ Parking Slot No.", "SON-00A-C-02008"],
  ["Unit Category", "Condo unit"],
  ["Area (M2)", "1200"],
  ["List Price (Php)", "6,500,000"],
  ["Building Name", "Sample Building Name"],
];

/* Lessee RA (variant "lessee", Figma 164005:165184): the reservation from step 1 and the lessee's TIS answers. */
const RESERVATION: Pair[] = [
  ["Date of Reservation", "08/12/2026"],
  ...RESERVATION_DETAILS.flatMap((d): Pair[] => (d ? [[d.label, d.value]] : [])),
];
const LESSEE_PERSONAL: Pair[] = Object.entries(TIS_LESSEE.personal).map(([l, v]): Pair => [l, l === "Date of Birth" ? usDate(v) : v]);
const LESSEE_BIRTH_PLACE: Pair[] = Object.entries(TIS_LESSEE.birthPlace);
const LESSEE_CONTACT: Pair[] = Object.entries(TIS_LESSEE.contact).map(([l, v]): Pair => [l, l.startsWith("Email") ? v : `+63 ${v}`]);

const BIRTH_PLACE: Pair[] = [
  ["Country", "Philippines"],
  ["State/Province", "Metro Manila (NCR)"],
  ["City/Municipality", "Quezon City"],
];

const CONTACT: Pair[] = [
  ["Email Address 1", "dr.alvarez@email.com"],
  ["Email Address 2", "luna.nova@email.com"],
  ["Mobile Number 1", "+1-555-984-3485"],
  ["Mobile Number 2", "+1-555-349-2938"],
  ["Landline", "555-234-2345"],
];

const ADDRESS: Pair[] = [
  ["Country", "Philippines"],
  ["State/Province", "Metro Manila (NCR)"],
  ["City/Municipality", "Quezon City"],
  ["Barangay", "Bagong Pag-asa"],
  ["House No./Building/ Street", "Unit 23C, Sunrise Residences, Orion Street"],
  ["Zip Code", "4565"],
];

const OCCUPATION: Pair[] = [
  ["Selected Occupation", "Employed"],
  ["TIN Number", "6546465465465"],
];

const BUSINESS: Pair[] = [
  ["Employer/Practice/ Business Name", "Acme Holdings Inc."],
  ["Job Title", "Project Manager"],
  ["Industry/Sector", "Information Technology"],
  ["Base of Occupation", "Remote"],
  ["Employee Salary/ Income Bracket", "$80,000 - $100,000"],
  ["Length of Work (In year)", "2 years"],
  ["Level of Designation", "Associate"],
  ["Professional Practice", "Software Engineering"],
];

const OFFICE: Pair[] = [
  ["Country", "Philippines"],
  ["State/Province", "Metro Manila (NCR)"],
  ["City/Municipality", "Quezon City"],
  ["Barangay", "-"],
  ["No./Floor/Room", "-"],
  ["Street", "-"],
  ["Zip Code", "5656"],
  ["Office Contact Number", "+1 (555) 000-0000"],
];

const BUYER_PERSONAL: Pair[] = [
  ["Prefix", "Mr"],
  ["First Name", "JOHN"],
  ["Middle Name", "RANSON"],
  ["Last Name", "DOE"],
  ["Suffix", "Jr."],
  ["Date Of Birth", "08/12/1996"],
  ["Religion", "Roman Catholic"],
  ["Nationality", "Filipino"],
  ["Civil Status", "Married"],
  ["Citizenship", "American"],
  ["Gender", "Male"],
];

const SPOUSE_PERSONAL: Pair[] = [
  ["Prefix", "Ms."],
  ["First Name", "ARYA"],
  ["Middle Name", "SAMANTHA"],
  ["Last Name", "STARK"],
  ["Suffix", "III"],
  ["Date of Birth", "02/29/1992"],
  ["Religion", "Christian"],
  ["Nationality", "Filipino"],
  ["Citizenship", "American"],
  ["Gender", "Female"],
];

const COBUYER_PERSONAL: Pair[] = [
  ["Prefix", "Mr."],
  ["First Name", "JON"],
  ["Middle Name", "DAENERYS"],
  ["Last Name", "SNOW"],
  ["Suffix", "Sr."],
  ["Date of Birth", "03/15/1989"],
  ["Religion", "Christian"],
  ["Civil Status", "Married"],
  ["Nationality", "British"],
  ["Citizenship", "American"],
  ["Gender", "Male"],
];

const REP_PERSONAL: Pair[] = [
  ["Prefix", "Mr."],
  ["First Name", "JON"],
  ["Middle Name", "DAENERYS"],
  ["Last Name", "SNOW"],
  ["Suffix", "Sr."],
  ["Date of Birth", "03/15/1989"],
  ["Citizenship", "American"],
  ["Religion", "Christian"],
  ["Gender", "Male"],
  ["Civil Status", "Married"],
];

const PEP_PERSONAL: Pair[] = [
  ["Prefix", "Mr."],
  ["First Name", "JON"],
  ["Middle Name", "DAENERYS"],
  ["Last Name", "SNOW"],
  ["Suffix", "Sr."],
];

const PEP_POSITION: Pair[] = [
  ["Position/s Held", "Senior Government Official"],
  ["Specific Government Position", "-"],
  ["Time Period Held", "01/29/2025 - 05/29/2025"],
  ["In What Country Was The Position Held?", "Singapore"],
];

const PEP_CONNECTION: Pair[] = [
  ["Your Relationship to This Person", "Other"],
  ["Relationship Details", "I am the authorized representative and long-term business partner of the buyer."],
  ["Source of Funds for Property Acquisition", "Salary Income"],
  ["Source of Fund Details", "The purchase will be funded through personal savings and monthly salary income."],
];

/* ------------------------------------------------------------------ */
/* Building blocks (Figma 175216:181478 "Review & Submit")             */
/* ------------------------------------------------------------------ */

/**
 * "Label : value" rows, two columns from md up (Figma "preview information":
 * 160px semibold grey label, a colon, the value). `wide` = one column, for
 * long answers.
 */
function Pairs({ pairs, wide = false }: { pairs: Pair[]; wide?: boolean }) {
  return (
    <dl className={`m-0 grid grid-cols-1 gap-x-4 gap-y-1 ${wide ? "" : "md:grid-cols-2"}`}>
      {pairs.map(([label, value]) => (
        <div key={label} className="flex min-w-0 gap-2 py-0.5 text-sm leading-5">
          <dt className="w-[120px] flex-shrink-0 font-semibold text-gray-500 md:w-[160px]">{label}</dt>
          <span aria-hidden="true" className="font-semibold text-gray-500">
            :
          </span>
          <dd className="m-0 min-w-0 flex-1 break-words text-gray-900">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Sub-heading inside a section: brand arrow icon and an 18px brand title. */
function SubSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h4 className="m-0 flex items-center gap-3 text-lg font-semibold leading-7 text-brand-500">
        <img src={arrowSquareRightIconUrl} alt="" width={24} height={24} className="flex-shrink-0" />
        {title}
      </h4>
      {children}
    </div>
  );
}

/** "Business and Employment Information" / "Office Address Information". */
function MinorHeading({ children }: { children: ReactNode }) {
  return <h5 className="m-0 mt-4 text-sm font-medium leading-5 text-brand-500">{children}</h5>;
}

/** Outlined "Edit" button next to a section title. */
function EditButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={"Edit " + label}
      onClick={onClick}
      className="inline-flex h-9 flex-shrink-0 cursor-pointer items-center rounded-lg border border-solid border-brand-500 bg-white px-3 text-sm font-semibold leading-5 text-brand-700 transition-colors hover:bg-brand-25"
    >
      Edit
    </button>
  );
}

/**
 * One top-level section: a light grey card with a brand title and Edit.
 * `icon` sections (Co-Buyer, Representative, PEP) use the people icon and an
 * 18px title, as in Figma.
 */
function SectionCard({
  title,
  icon = false,
  onEdit,
  children,
}: {
  title: string;
  icon?: boolean;
  onEdit?: () => void;
  children: ReactNode;
}) {
  return (
    <section className={`flex flex-col rounded-xl border border-solid border-gray-200 bg-gray-50 p-4 md:p-5 ${icon ? "gap-4" : "gap-5"}`}>
      <div className="flex flex-wrap items-center gap-3">
        {icon && <img src={coBuyerIconUrl} alt="" width={24} height={24} />}
        <h3 className={`m-0 font-semibold text-brand-500 ${icon ? "text-lg leading-7" : "text-xl leading-[30px]"}`}>{title}</h3>
        {onEdit && <EditButton label={title} onClick={onEdit} />}
      </div>
      {children}
    </section>
  );
}

/** Sub-sections inside a section, 32px apart. */
function Stack({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-8">{children}</div>;
}

/** White entry card inside a section (Co-Buyer #1, PEP Entry #1, representative), collapsible when titled. */
function EntryCard({ title, onEdit, children }: { title?: string; onEdit?: () => void; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="flex flex-col gap-6 rounded-xl border border-solid border-gray-200 bg-white px-4 py-4 md:px-5">
      {title && (
        <>
          <div className="flex items-center gap-3">
            <h4 className="m-0 text-base font-semibold leading-6 text-brand-500">{title}</h4>
            {onEdit && <EditButton label={title} onClick={onEdit} />}
            <button
              type="button"
              aria-label={(open ? "Collapse " : "Expand ") + title}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="ml-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-brand-500 hover:bg-gray-50"
            >
              {open ? <ChevronUpIcon className="h-5 w-5" /> : <ChevronDownIcon className="h-5 w-5" />}
            </button>
          </div>
          {open && <hr className="m-0 border-0 border-t border-solid border-gray-200" />}
        </>
      )}
      {open && <Stack>{children}</Stack>}
    </div>
  );
}

/** Pairs on the left, the uploaded ID / selfie on the right ("ID:" over a framed thumbnail). */
function WithPhotos({ photos, children }: { photos: { label: string; src: string; alt: string }[]; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
      <div className="min-w-0 flex-1">{children}</div>
      <div className="flex flex-row gap-4 md:w-[140px] md:flex-col">
        {photos.map((photo) => (
          <figure key={photo.label} className="m-0 flex flex-col gap-2">
            <figcaption className="text-sm font-semibold leading-5 text-gray-500">{photo.label}</figcaption>
            <span className="block rounded-md border border-solid border-gray-200 bg-white p-1">
              <img src={photo.src} alt={photo.alt} className="block h-[91px] w-[132px] rounded object-cover" />
            </span>
          </figure>
        ))}
      </div>
    </div>
  );
}

/** Full-width pale blue bar before the spouse's details. */
function SpouseBanner() {
  return <h4 className="m-0 rounded-md bg-brand-50 px-2 py-1 text-xl font-semibold leading-[30px] text-brand-500">Spouse information</h4>;
}

function OccupationBlock() {
  return (
    <SubSection title="Occupation Information">
      <Pairs pairs={OCCUPATION} />
      <MinorHeading>Business and Employment Information</MinorHeading>
      <Pairs pairs={BUSINESS} />
      <MinorHeading>Office Address Information</MinorHeading>
      <Pairs pairs={OFFICE} />
    </SubSection>
  );
}

function SpouseBlock() {
  return (
    <>
      <SpouseBanner />
      <SubSection title="Personal Details">
        <WithPhotos photos={[{ label: "Spouse ID:", src: reviewSamplePassportUrl, alt: "Spouse's uploaded ID" }]}>
          <Pairs pairs={SPOUSE_PERSONAL} />
        </WithPhotos>
      </SubSection>
      <SubSection title="Birth Place Information">
        <Pairs pairs={BIRTH_PLACE} />
      </SubSection>
      <SubSection title="Contact Information">
        <Pairs pairs={CONTACT} />
      </SubSection>
      <OccupationBlock />
    </>
  );
}

function ReadOnlyCheck({ children }: { children: ReactNode }) {
  return (
    <span className="flex items-start gap-2 text-sm font-medium leading-5 text-gray-700">
      <span className="pt-0.5">
        <Checkbox checked readOnly disabled aria-label={typeof children === "string" ? children : undefined} />
      </span>
      {children}
    </span>
  );
}

/**
 * Terms / Data Privacy / Consent: a section card with the agreement text cut
 * off until "See More", and the box(es) the buyer ticked on that step.
 */
function AgreementPreview({ title, agreements, children }: { title: string; agreements: readonly string[]; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <SectionCard title={title}>
      <div className="flex flex-col gap-4">
        <div className={`text-base leading-6 text-gray-600 ${expanded ? "" : "max-h-[275px] overflow-hidden"}`}>{children}</div>
        <div className="flex flex-col gap-3">
          {agreements.map((agreement) => (
            <ReadOnlyCheck key={agreement}>{agreement}</ReadOnlyCheck>
          ))}
        </div>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((e) => !e)}
          className="w-fit cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold leading-5 text-brand-700 hover:underline"
        >
          {expanded ? "See Less" : "See More"}
        </button>
      </div>
    </SectionCard>
  );
}

/* ------------------------------------------------------------------ */
/* Step                                                                */
/* ------------------------------------------------------------------ */

export default function ReviewStepV4({
  variant = "buyer",
  onEdit,
  onReadyChange,
}: {
  /** "lessee": the MyDMCI lease RA — reservation details, lessee and co-lessee only. */
  variant?: "buyer" | "lessee";
  /** Jump back to a step (1–7) to change its answers. */
  onEdit: (step: number) => void;
  /** Fires with true once the final confirmation is ticked. */
  onReadyChange?: (ready: boolean) => void;
}) {
  const [confirmed, setConfirmed] = useState(false);
  const lessee = variant === "lessee";
  const coParty = lessee ? "Co-Lessee" : "Co-Buyer";

  useEffect(() => {
    onReadyChange?.(confirmed);
  }, [confirmed, onReadyChange]);

  // The whole page scrolls (no scrolling inside the card), as in Figma.
  return (
    <section className="antialiased w-full rd-v3 flex flex-col px-4 pt-4 md:px-0 md:pt-0">
      <StepHeaderV3 hideStep step={9} total={9} icon={TaskDone01Icon} title="Review & Submit" className="flex-shrink-0 pb-6">
        Review the details below to ensure they are correct and up to date before submission.
      </StepHeaderV3>

      <div className="flex flex-col gap-8 bg-white p-0 md:rounded-xl md:border md:border-solid md:border-gray-200 md:p-5">
        <SectionCard title={lessee ? "Reservation Details" : "Buyer & Property Information"} onEdit={() => onEdit(1)}>
          <Pairs pairs={lessee ? RESERVATION : BUYER_PROPERTY} />
        </SectionCard>

        <SectionCard title={lessee ? "Lessee information" : "Client/Company Representative"} onEdit={() => onEdit(2)}>
          <Stack>
            <SubSection title="Personal Details">
              <WithPhotos
                photos={[
                  { label: "ID:", src: reviewSampleIdUrl, alt: "Your uploaded government ID" },
                  { label: "Selfie:", src: reviewSampleSelfieUrl, alt: "Your live selfie" },
                ]}
              >
                {lessee ? (
                  <Pairs pairs={LESSEE_PERSONAL} />
                ) : (
                <div className="flex flex-col gap-4">
                  <Pairs
                    wide
                    pairs={[
                      [
                        "Account Type",
                        <>
                          <b className="font-semibold">Private Individual (Adult)</b>
                          <span className="block text-gray-500">I am a private individual OR a representative of a private partnership.</span>
                        </>,
                      ],
                    ]}
                  />
                  <Pairs pairs={BUYER_PERSONAL} />
                </div>
                )}
              </WithPhotos>
            </SubSection>
            <SubSection title="Birth Place Information">
              <Pairs pairs={lessee ? LESSEE_BIRTH_PLACE : BIRTH_PLACE} />
            </SubSection>
            <SubSection title="Contact Information">
              <Pairs pairs={lessee ? LESSEE_CONTACT : CONTACT} />
            </SubSection>
            <SubSection title="Present Address">
              <Pairs pairs={ADDRESS} />
            </SubSection>
            <SubSection title="Home Address">
              <Pairs pairs={ADDRESS} />
            </SubSection>
            {!lessee && (
            <SubSection title="Home Ownership">
              <Pairs
                pairs={[
                  ["Ownership Category", "Owned"],
                  ["Length of Stay (In Year)", "1 year"],
                ]}
              />
            </SubSection>
            )}
            <OccupationBlock />
            <SubSection title="Preferred Mailing Address">
              <Pairs
                pairs={[
                  ["Preferred Mailing Address Source", lessee ? "Primary Lessee" : "Primary Buyer"],
                  ["Preferred Mailing Address", "Home address"],
                  ["Preferred Mailing Method", "Courier"],
                ]}
              />
              <Pairs
                wide
                pairs={[
                  ["Special Mailing Instruction", "Please send your correspondence to the following address: 123 Maple Street, Quezon City, Philippines."],
                ]}
              />
            </SubSection>
            {!lessee && (
            <>
            <SubSection title="Reason for Buying">
              <Pairs
                wide
                pairs={[
                  [
                    "Chosen option",
                    <span className="flex flex-wrap gap-2">
                      {["Upgrade", "Relocate", "Other"].map((reason) => (
                        <span key={reason} className="rounded-full border border-solid border-gray-200 bg-white px-2.5 py-0.5 text-xs font-medium leading-[18px] text-gray-700">
                          {reason}
                        </span>
                      ))}
                    </span>,
                  ],
                  ["Buying Reason", "I am interested in purchasing this item because it meets my needs for quality and functionality."],
                ]}
              />
            </SubSection>
            <SubSection title="Source of Awareness">
              <Pairs
                wide
                pairs={[
                  [
                    "Chosen option",
                    <span className="flex flex-col gap-2">
                      {["Other Sources (Social media)", "Referral: Homeowner", "Other Sources"].map((source) => (
                        <ReadOnlyCheck key={source}>{source}</ReadOnlyCheck>
                      ))}
                    </span>,
                  ],
                ]}
              />
            </SubSection>
            <hr className="m-0 border-0 border-t border-solid border-gray-200" />
            <SpouseBlock />
            </>
            )}
          </Stack>
        </SectionCard>

        <SectionCard title={`${coParty} Information`} icon>
          <EntryCard title={`${coParty} #1`} onEdit={() => onEdit(2)}>
            <SubSection title="Personal Details">
              <WithPhotos photos={[{ label: `${coParty} #1 ID:`, src: reviewSamplePassportUrl, alt: `${coParty}'s uploaded ID` }]}>
                <Pairs pairs={COBUYER_PERSONAL} />
              </WithPhotos>
            </SubSection>
            <SubSection title="Birth Place Information">
              <Pairs pairs={BIRTH_PLACE} />
            </SubSection>
            <SubSection title="Contact Information">
              <Pairs pairs={CONTACT} />
            </SubSection>
            <SubSection title="Present Address">
              <Pairs pairs={ADDRESS} />
            </SubSection>
            <SubSection title="Home Address">
              <Pairs pairs={ADDRESS} />
            </SubSection>
            <OccupationBlock />
            <hr className="m-0 border-0 border-t border-solid border-gray-200" />
            <SpouseBlock />
          </EntryCard>
        </SectionCard>

        {!lessee && (
        <>
        <SectionCard title="Representative Information" icon onEdit={() => onEdit(2)}>
          <EntryCard>
            <Pairs wide pairs={[["Type of Representative", "Attorney-in-Fact"]]} />
            <SubSection title="Personal Details">
              <Pairs pairs={REP_PERSONAL} />
            </SubSection>
            <SubSection title="Birth Place Information">
              <Pairs pairs={BIRTH_PLACE} />
            </SubSection>
            <SubSection title="Contact Information">
              <Pairs pairs={CONTACT} />
            </SubSection>
            <SubSection title="Present Address">
              <Pairs pairs={ADDRESS} />
            </SubSection>
            <SubSection title="Home Address">
              <Pairs pairs={ADDRESS} />
            </SubSection>
            <SubSection title="Relationship with Buyer">
              <Pairs
                wide
                pairs={[
                  ["Name Of Relationship", "Other"],
                  ["Details", "I am a relative of the buyer and am assisting with the transaction and documentation."],
                ]}
              />
            </SubSection>
          </EntryCard>
        </SectionCard>

        <SectionCard title="Politically Exposed Person (PEP) Details" icon>
          <EntryCard title="PEP Entry #1" onEdit={() => onEdit(2)}>
            <SubSection title="Personal Details">
              <Pairs pairs={PEP_PERSONAL} />
            </SubSection>
            <SubSection title="Government Position Details">
              <Pairs pairs={PEP_POSITION} />
            </SubSection>
            <SubSection title="Your Connection & Funding Source">
              <Pairs wide pairs={PEP_CONNECTION} />
            </SubSection>
          </EntryCard>
        </SectionCard>
        </>
        )}

        <AgreementPreview title="Terms and Condition" agreements={[TERMS_AGREEMENTS[0]]}>
          <TermsAgreementText />
        </AgreementPreview>

        <AgreementPreview title="Data Privacy Policy" agreements={[PRIVACY_AGREEMENT]}>
          <PrivacyPolicyText />
        </AgreementPreview>

        <AgreementPreview title="Customer Acceptance Policy & Client Consent" agreements={CONSENTS}>
          <ConsentPolicyText />
        </AgreementPreview>

        {/* Final confirmation, at the end of the review (Figma "Checkbox"). */}
        <label className="flex cursor-pointer items-start gap-2 py-2">
          <span className="pt-0.5">
            <Checkbox checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
          </span>
          <span className="text-sm font-medium leading-5 text-gray-700">
            I confirm that all information provided is accurate and complete to the best of my knowledge.
          </span>
        </label>
      </div>
    </section>
  );
}
