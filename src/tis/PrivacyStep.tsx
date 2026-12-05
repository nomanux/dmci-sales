import { useState } from "react";
import { CheckRow } from "./fields";

/** Figma 175307:197589 "Privacy Policy & Identity Verification (Web)": shown before step 1, no stepper. */

export function PrivacyPolicyText() {
  return (
    <>
      <h3 className="m-0 text-base font-semibold leading-7 text-gray-900">DMCI Homes Privacy Policy</h3>
      <p className="m-0">
        We, DMCI Project Developers, Inc. (the "Company"), together with its subsidiaries, special projects and business units, highly value
        the confidentiality of information you have entrusted us. We highly regard your personal, sensitive and privileged information such
        that it will only be used for its intended purpose (or as may be required by existing national and local laws, rules and
        regulations), kept within the agreed period and protected against data privacy breach.
      </p>
      <p className="m-0">
        Any personal, sensitive and privileged information that you provide shall be kept safe under the Data Privacy Act of 2012 (the
        "Act"), applicable laws of the Philippines and the Company's very own commitment through its Data Privacy Policy.
      </p>
      <p className="m-0">
        Personal, sensitive and privileged information that you provide shall be used for transactions related to the sale of the
        Company's products and all matters arising out of the said transaction. Information collected by the Company shall be considered
        accurate unless the Client/Potential Client requests for update. It shall never be the responsibility of the Company to ensure
        validity/accuracy of information shared by the Client/Potential Client.
      </p>
      <p className="m-0">
        Under the Data Privacy Act of 2012, you have the right to access, modify, erase and/or object to any processing of personal,
        sensitive or privileged data that you have provided to us. To do so, kindly contact our Data Protection Officer with the following
        information:
      </p>
      <p className="m-0">
        <strong className="font-semibold">Name</strong>: Josephine C. Isidro
        <br />
        <strong className="font-semibold">Address</strong>: 1321 Apolinario St., Bray. Bangkal, Makati City PH 1322
        <br />
        <strong className="font-semibold">Phone No.:</strong> (02) 555-7777 x7863
        <br />
        <strong className="font-semibold">Email Address:</strong> dataprivacyoffice@dmcihomes.com
      </p>
      <p className="m-0">
        The Company will not impose any charge to cover the cost of verifying a request for information and locating, retrieving, reviewing
        and copying any material requested. Please note, however, that the Company’s decision to provide such access or consider any request
        for correction, erasure and objection to process of the personal data as it appears in our records is subject to any exceptions
        under applicable laws, rules and regulations and/or the Act.
      </p>
      <p className="m-0">
        We have implemented technological, organizational, and physical security measures to protect your information from loss, misuse,
        modification, unauthorized or accidental access or disclosure, alteration or destruction. We put in effect safeguards such as:
        Keeping and protecting your information using a secured server behind a firewall, deploying encryption on computing devices and
        physical security controls Restricting access to your information only to qualified and authorized personnel who hold your
        information with strict confidentiality including third-party personnel/company who may be required to process your information.
      </p>
      <p className="m-0">
        The data will be kept within 10 years from date of last engagement (e.g. release of transferred title, release of documents related
        to back-out) or as may be required by existing laws, rules and regulations, unless you request your data to be deleted in our
        systems, databases and hard copies earlier than this date, subject to limitation of applicable laws and/or the Act. Once deleted,
        your information will no longer be searchable or included in anonymous searches and will be completely removed from all the storage
        location. By agreeing to this policy, you explicitly and unambiguously consent to the collection, processing and storage of your
        personal, sensitive and privileged data by DMCI Project Developers, Inc. for the purpose(s) described in this Data Privacy Notice.
      </p>
    </>
  );
}

export default function PrivacyStep({ agreed, onAgreedChange, onContinue }: { agreed: boolean; onAgreedChange: (v: boolean) => void; onContinue: () => void }) {
  const [tried, setTried] = useState(false);
  return (
    <div className="flex w-full flex-col items-center px-4 md:px-0">
      <h1 className="m-0 pb-5 pt-10 text-center text-2xl font-bold leading-8 text-brand-500">Privacy Policy &amp; Identity Verification</h1>
      <section className="flex w-full flex-col gap-6 rounded-[20px] bg-white p-5">
        <div className="flex flex-col gap-1 rounded-lg border-0 border-l-2 border-solid border-[#0a4dd7] bg-[#f0f5ff] px-4 py-2 text-sm leading-5 text-[#052465]">
          <p className="m-0 font-bold">Important Notice</p>
          <p className="m-0">
            Before proceeding with your registration, please carefully read and agree to our Privacy Policy. You will also need to upload a
            valid government-issued ID for identity verification.
          </p>
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex h-[430px] flex-col gap-4 overflow-y-auto rounded-lg bg-gray-50 p-6 text-base leading-6 text-gray-600 [scrollbar-color:#b3b8db_#eaecf5] [scrollbar-width:thin]">
            <PrivacyPolicyText />
          </div>
          <CheckRow checked={agreed} onChange={onAgreedChange}>
            <span className="font-medium">I have read, understood, and agree to the DMCI Homes Privacy Policy and Terms.</span>
          </CheckRow>
          {tried && !agreed && (
            <p role="alert" className="m-0 text-sm leading-5 text-[#f04438]">
              You must agree to the Privacy Policy to continue.
            </p>
          )}
        </div>
        <div className="flex justify-center pt-5">
          <button
            type="button"
            onClick={() => (agreed ? onContinue() : setTried(true))}
            className="btn-base btn-md btn-primary w-40"
          >
            I agree &amp; Continue
          </button>
        </div>
      </section>
    </div>
  );
}
