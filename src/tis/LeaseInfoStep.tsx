import { SectionHeading } from "./blocks";

/**
 * TIS step 3, "Lessee Information": unit and lease terms the seller set, read only.
 * Figma: DMCI-SID-Portal, Customer Portal (Client), 163745:113304.
 */
const LEASE_TERMS: [label: string, value: string][] = [
  ["Project Name", "Tower A"],
  ["Building/Unit No.", "Unit 1294"],
  ["Parking Slot No.", "Tower A"],
  ["Type of Unit", "1 Bedroom"],
  ["Unit Dress Up", "Standard"],
  ["Lease Term and Rate", "12 Months · PHP 25,000"],
];

export default function LeaseInfoStep() {
  return (
    <div className="flex flex-col gap-4">
      <SectionHeading title="Unit & Lease Terms" />
      <dl className="m-0 grid grid-cols-1 gap-x-5 gap-y-5 rounded-xl bg-gray-50 p-4 sm:grid-cols-2 md:grid-cols-3 md:p-5">
        {LEASE_TERMS.map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs leading-[18px] text-gray-500">{label}</dt>
            <dd className="m-0 text-sm font-medium leading-5 text-gray-900">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
