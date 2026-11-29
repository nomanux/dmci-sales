import type { Invite } from "../invite";

/**
 * TIS step 3: the unit and lease terms the seller set (read only).
 * Figma: DMCI-SID-Portal, "Client/Company Representative" (Lessee Information) 163745:113304.
 */

export function leaseTermRows(invite: Invite): [string, string][] {
  return [
    ["Project Name", invite.project],
    ["Building/Unit No.", invite.unit],
    ["Parking Slot No.", invite.parking || "None"],
    ["Type of Unit", invite.unitType || "1 Bedroom"],
    ["Unit Dress Up", invite.dressUp],
    ["Lease Term and Rate", `${invite.leaseTerm.replace("months", "Months")} · PHP ${invite.leaseRate.toLocaleString("en-US")}`],
  ];
}

export default function LeaseTermsStep({ invite }: { invite: Invite }) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="m-0 text-xl font-semibold leading-[30px] text-[#07389d]">Unit &amp; Lease Terms</h2>
      <dl className="m-0 grid grid-cols-1 gap-5 rounded-lg bg-[#f8f9fc] p-5 sm:grid-cols-3">
        {leaseTermRows(invite).map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs leading-[18px] text-[#4b5563]">{label}</dt>
            <dd className="m-0 text-sm font-medium leading-5 text-[#111827]">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
