// RA form v3 copy of BuyerPropertyStep.tsx: StepHeaderV3 banner, focused card and compact fields. The original stays as v1/v2 use it.
import StepHeaderV3 from "./StepHeaderV3";
import "./RepresentativeDetailsStepV3.css";
import "./RepresentativeDetailsStepV4.css";

/**
 * Step 1 of the RA track — "Leasing Property Information".
 * Adapted from RAForm's step 1 to sit inside the CaptureSelfieTrack shell:
 * same card/heading/field scale as BuyerDetailsStep (`.form-lg`), and no
 * inline buttons since the shell's fixed footer carries Previous / Save as
 * draft / Next.
 */

// Read-only reservation details carried over from the unit and agent picked earlier in the flow.
// `newRow` starts the item on a new row of the 3-column grid, matching the design's grouping.
const RESERVATION_DETAILS: { label: string; value: string; newRow?: boolean }[] = [
  { label: "Property Name", value: "Alta Vista De Boracay" },
  { label: "Unit / Lot No. / Parking Slot No.", value: "SON-00A-C-02008" },
  { label: "Unit Category", value: "Condo unit" },
  { label: "Building Name", value: "Sample Building Name" },
  { label: "Area (M²)", value: "1200" },
  { label: "Account Type", value: "RTO", newRow: true },
  { label: "Primary Agent", value: "Juan Dela Cruz" },
  { label: "List Price (Php)", value: "6,500,000", newRow: true },
  { label: "Payment Details", value: "Maya" },
  { label: "Mode Of Payment", value: "Cash" },
];

export default function BuyerPropertyStepV4() {
  return (
    <section className="form-lg w-full md:max-h-full rd-v3 rd-v4 flex flex-col px-4 pt-4 md:px-0 md:pt-0">
      <StepHeaderV3 hideStep step={1} total={9} title="Leasing Property Information" className="flex-shrink-0 pb-6">
        (Regular Leasing / Rent to Own)
      </StepHeaderV3>

      <div className="flex min-h-0 flex-col overflow-hidden bg-white pt-6 md:flex-1 md:rounded-xl md:border md:border-solid md:border-gray-200">

      {/* Only the card body scrolls; the title stays put. */}
      <div className="md:flex-1 md:min-h-0 md:overflow-y-auto">
      <div className="px-4 md:px-8 pb-6 flex flex-col gap-6">
        {/* Reservation Details: read-only, shown as values (they come from the unit and agent picked earlier). */}
        <div className="flex flex-col gap-3">
          <h3 className="m-0 text-sm font-semibold leading-5 text-gray-900">Reservation Details</h3>
          <dl className="m-0 grid grid-cols-1 gap-x-4 gap-y-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2 md:grid-cols-3">
            {RESERVATION_DETAILS.map((detail) => (
              <div key={detail.label} className={`flex min-w-0 flex-col gap-0.5${detail.newRow ? " md:col-start-1" : ""}`}>
                <dt className="text-xs leading-4 text-gray-500">{detail.label}</dt>
                <dd className="m-0 break-words text-sm font-medium leading-5 text-gray-900">{detail.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      </div>
    </div>
    </section>
  );
}
