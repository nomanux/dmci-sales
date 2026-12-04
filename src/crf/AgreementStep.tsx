import { AGENT } from "./data";

/** Step 5, Figma 175307:198601 "Client Registration Agreement (Web)". */
export default function AgreementStep() {
  return (
    <div className="flex flex-col gap-10">
      <dl className="m-0 flex flex-col gap-3 text-base leading-6">
        <div className="flex flex-wrap gap-3">
          <dt className="font-semibold text-gray-700">Agent Name:</dt>
          <dd className="m-0 text-gray-700">{AGENT.name}</dd>
        </div>
        <div className="flex flex-wrap gap-3">
          <dt className="font-semibold text-gray-700">Sales Group:</dt>
          <dd className="m-0 text-gray-700">{AGENT.salesGroup}</dd>
        </div>
      </dl>
      <p className="m-0 text-sm leading-5 text-gray-700">
        I hereby authorize the agent whose name appears above, an authorized DMCI Homes sales representative, as my seller of choice for the
        next <strong className="font-semibold text-gray-900">30 calendar days</strong>. No other seller/sales group should be recognized
        and/or credited by DMCI Homes should I decide to make a reservation deposit for a period of{" "}
        <strong className="font-semibold text-gray-900">30 calendar days</strong> from the submission of this agreement.
      </p>
    </div>
  );
}
