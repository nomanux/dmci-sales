import { StepCard } from "./ApplyLayout";

/**
 * RA step 1, "Leasing Property Information" (Figma 164005:156862).
 * Read-only: the seller set the reservation when sending the TIS link,
 * so the lessee only checks it here.
 */

type Detail = { label: string; value: string; required?: boolean };

// Figma rows of three; null leaves a cell empty so the next row starts on the left.
export const RESERVATION_DETAILS: (Detail | null)[] = [
  { label: "Property Name", value: "Alta Vista De Boracay" },
  { label: "Unit / Lot No. / Parking Slot No.", value: "SON-00A-C-02008" },
  { label: "Unit Category", value: "Condo unit" },
  { label: "Building Name", value: "Sample Building Name" },
  { label: "Area (M²)", value: "1200" },
  null,
  { label: "Account Type", value: "RTO" },
  { label: "Primary Agent", value: "Juan Dela Cruz", required: true },
  null,
  { label: "List Price (Php)", value: "6,500,000" },
  { label: "Payment Details", value: "Maya", required: true },
  { label: "Mode Of Payment", value: "Cash", required: true },
];

export default function LeasingPropertyStep() {
  return (
    <StepCard title="Leasing Property Information" description="(Regular Leasing / Rent to Own)">
      <div className="flex flex-col gap-4">
        <h2 className="m-0 text-base font-semibold leading-6 text-brand-500">Reservation Details</h2>
        <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 md:grid-cols-3">
          {RESERVATION_DETAILS.map((d, i) =>
            d ? (
              <div key={d.label} className="flex min-w-0 flex-col gap-1.5">
                <span className="text-sm font-medium leading-5 text-gray-700">
                  {d.label}
                  {d.required && <span className="text-brand-600"> *</span>}
                </span>
                {/* Looks like a disabled input: the value can't be changed here. */}
                <div
                  aria-readonly="true"
                  className="flex h-10 items-center truncate rounded-lg border border-solid border-gray-300 bg-gray-50 px-3 text-base leading-6 text-gray-900"
                >
                  {d.value}
                </div>
              </div>
            ) : (
              <div key={`gap-${i}`} className="hidden md:block" />
            ),
          )}
        </div>
      </div>
    </StepCard>
  );
}
