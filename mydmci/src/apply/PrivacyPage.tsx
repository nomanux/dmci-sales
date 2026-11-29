import { useState } from "react";
import Checkbox from "@/Checkbox";
import { navigate } from "../router";
import ApplyLayout, { primaryBtn } from "./ApplyLayout";
import { loadDraft, saveDraft } from "./tisData";
import mascot from "../assets/privacy-mascot.png";

/**
 * /mydmci/apply/:code/privacy: privacy policy agreement before the TIS form.
 * Figma: DMCI-SID-Portal, "Privacy Policy & Identity Verification (Web)" 163747:139027.
 */

export const PRIVACY_PARAGRAPHS = [
  `We, DMCI Project Developers, Inc. (the "Company"), together with its subsidiaries, special projects and business units, highly value the confidentiality of information you have entrusted us. We highly regard your personal, sensitive and privileged information such that it will only be used for its intended purpose (or as may be required by existing national and local laws, rules and regulations), kept within the agreed period and protected against data privacy breach.`,
  `Any personal, sensitive and privileged information that you provide shall be kept safe under the Data Privacy Act of 2012 (the "Act"), applicable laws of the Philippines and the Company's very own commitment through its Data Privacy Policy.`,
  `Personal, sensitive and privileged information that you provide shall be used for transactions related to the sale of the Company's products and all matters arising out of the said transaction. Information collected by the Company shall be considered accurate unless the Client/Potential Client requests for update. It shall never be the responsibility of the Company to ensure validity/accuracy of information shared by the Client/Potential Client.`,
  `Under the Data Privacy Act of 2012, you have the right to access, modify, erase and/or object to any processing of personal, sensitive or privileged data that you have provided to us. To do so, kindly contact our Data Protection Officer with the following information:`,
];

const DPO: [string, string][] = [
  ["Name", "Josephine C. Isidro"],
  ["Address", "1321 Apolinario St., Bray. Bangkal, Makati City PH 1322"],
  ["Phone No.", "(02) 555-7777 x7863"],
  ["Email Address", "dataprivacyoffice@dmcihomes.com"],
];

const MORE = [
  `The Company will not impose any charge to cover the cost of verifying a request for information and locating, retrieving, reviewing and copying any material requested. Please note, however, that the Company’s decision to provide such access or consider any request for correction, erasure and objection to process of the personal data as it appears in our records is subject to any exceptions under applicable laws, rules and regulations and/or the Act.`,
  `We have implemented technological, organizational, and physical security measures to protect your information from loss, misuse, modification, unauthorized or accidental access or disclosure, alteration or destruction. We put in effect safeguards such as: Keeping and protecting your information using a secured server behind a firewall, deploying encryption on computing devices and physical security controls Restricting access to your information only to qualified and authorized personnel who hold your information with strict confidentiality including third-party personnel/company who may be required to process your information.`,
  `The data will be kept within 10 years from date of last engagement (e.g. release of transferred title, release of documents related to back-out) or as may be required by existing laws, rules and regulations, unless you request your data to be deleted in our systems, databases and hard copies earlier than this date, subject to limitation of applicable laws and/or the Act. Once deleted, your information will no longer be searchable or included in anonymous searches and will be completely removed from all the storage location. By agreeing to this policy, you explicitly and unambiguously consent to the collection, processing and storage of your personal, sensitive and privileged data by DMCI Project Developers, Inc. for the purpose(s) described in this Data Privacy Notice.`,
];

export function PolicyText() {
  return (
    <>
      <h2 className="m-0 text-base font-semibold leading-7 text-[#111827]">DMCI Homes Privacy Policy</h2>
      {PRIVACY_PARAGRAPHS.map((p) => (
        <p key={p.slice(0, 24)} className="m-0 text-base leading-6 text-[#4b5563]">
          {p}
        </p>
      ))}
      <p className="m-0 text-base leading-6 text-[#4b5563]">
        {DPO.map(([k, v]) => (
          <span key={k} className="block">
            <strong className="font-semibold">{k}</strong>: {v}
          </span>
        ))}
      </p>
      {MORE.map((p) => (
        <p key={p.slice(0, 24)} className="m-0 text-base leading-6 text-[#4b5563]">
          {p}
        </p>
      ))}
    </>
  );
}

export default function PrivacyPage({ code }: { code: string }) {
  const [agreed, setAgreed] = useState(() => loadDraft(code).agreedPrivacy);
  const [attempted, setAttempted] = useState(false);

  function next() {
    setAttempted(true);
    if (!agreed) return;
    saveDraft(code, { ...loadDraft(code), agreedPrivacy: true });
    navigate(`apply/${code}/form/1`);
  }

  return (
    <ApplyLayout
      footer={
        <footer className="flex flex-col">
          <p className="m-0 flex items-center justify-center gap-6 border-0 border-t border-solid border-[#f3f4f6] px-4 py-1 text-center text-xs leading-[18px] text-[#9e9e9e]">
            <span aria-hidden className="block h-8 w-[17px] shrink-0 overflow-hidden">
              <img src={mascot} alt="" className="block h-full w-full object-cover" />
            </span>
            <span>
              Your privacy matters. Learn how we collect and protect your data in our{" "}
              <span className="font-medium text-[#07389d]">Privacy Policy</span>.
            </span>
          </p>
          <p className="m-0 flex h-14 items-center justify-end border-0 border-t border-solid border-[#e9eaeb] bg-white px-4 text-xs leading-[18px] text-[#85888e] lg:px-24">
            Need help? Contact us at&nbsp;
            <a href="mailto:crfsupport@dmcihomes.com" className="font-medium text-[#0a4dd7] no-underline">
              crfsupport@dmcihomes.com
            </a>
          </p>
        </footer>
      }
    >
      <div className="flex flex-col items-center pb-5 pt-4">
        <h1 className="m-0 pb-3 text-center text-2xl font-bold leading-8 text-[#07389d]">Privacy Policy &amp; Identity Verification</h1>
      </div>
      <section className="flex flex-col items-center gap-6 rounded-[20px] bg-white p-5">
        <div className="w-full rounded-lg border-0 border-l-2 border-solid border-[#0a4dd7] bg-[#f0f5ff] px-4 py-2 text-sm leading-5 text-[#052465]">
          <p className="m-0 font-bold">Important Notice</p>
          <p className="m-0 mt-1">
            Before proceeding with your registration, please carefully read and agree to our Privacy Policy. You will also need to upload a
            valid government-issued ID for identity verification.
          </p>
        </div>

        <div className="flex w-full flex-col gap-4">
          <div
            tabIndex={0}
            aria-label="DMCI Homes Privacy Policy"
            className="flex h-[430px] flex-col gap-4 overflow-y-auto rounded-lg bg-[#f9fafb] p-6 [scrollbar-color:#b3b8db_#eaecf5]"
          >
            <PolicyText />
          </div>
          <label className="flex cursor-pointer items-start gap-2 text-sm font-medium leading-5 text-[#374151]">
            <Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5" />
            I have read, understood, and agree to the DMCI Homes Privacy Policy and Terms.
          </label>
          {attempted && !agreed && (
            <p role="alert" className="m-0 text-sm leading-5 text-[#f04438]">
              You must agree to the Privacy Policy to continue.
            </p>
          )}
        </div>

        <div className="flex w-full justify-center pt-5">
          <button type="button" onClick={next} className={`${primaryBtn} w-40`}>
            I agree &amp; Continue
          </button>
        </div>
      </section>
    </ApplyLayout>
  );
}
