import Input from "../Input";
import SelectV3 from "../SelectV3";
import { CheckRow, TagPicker, opts } from "./fields";
import { INQUIRY_CHANNELS, LOCATIONS, PROPERTIES, SALES_OFFICES, type CrfData } from "./data";

/** Step 4, Figma 175307:198664 / 175307:198807 "Inquiry Details (Web)". */

// Three columns of sources; the last column's rows have a detail field beside them.
const SOURCES = [
  ["Online", "Agent’s Effort", "Outdoor ads"],
  ["Referral: Homeowner", "Referral: DMCI Employee", "Referral: Others"],
  ["Booth exhibit", "Property Sites/ Sales Office", "Other Sources"],
];

export default function InquiryStep({ data, onChange }: { data: CrfData; onChange: (d: CrfData) => void }) {
  const set = (patch: Partial<CrfData>) => onChange({ ...data, ...patch });
  const toggle = (s: string, on: boolean) => set({ learnedFrom: on ? [...data.learnedFrom, s] : data.learnedFrom.filter((x) => x !== s) });
  const has = (s: string) => data.learnedFrom.includes(s);

  return (
    <div className="flex flex-col gap-8">
      <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
        <legend className="mb-3 p-0 text-base font-medium leading-6 text-brand-500">I inquired through...</legend>
        <div role="radiogroup" aria-label="I inquired through" className="flex flex-wrap gap-2.5">
          {INQUIRY_CHANNELS.map((c) => {
            const on = data.inquiredThrough === c;
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => set({ inquiredThrough: c })}
                className={`h-12 cursor-pointer rounded-xl border border-solid px-4 text-base transition-colors ${
                  on ? "border-brand-400 bg-[#f0f5ff] font-semibold text-brand-500" : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="m-0 flex flex-col gap-4 border-0 p-0">
        <legend className="mb-1 p-0">
          <span className="block text-base font-medium leading-6 text-brand-500">I learned about the DMCI Homes property from: *</span>
          <span className="block text-xs leading-[18px] text-gray-500">Please mark all that apply</span>
        </legend>
        <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-[1fr_1fr_1fr_182px]">
          {[0, 1, 2].map((row) => (
            <div key={row} className="contents">
              {SOURCES.map((col) => (
                <div key={col[row]} className="flex items-center md:min-h-10">
                  <CheckRow checked={has(col[row])} onChange={(on) => toggle(col[row], on)}>
                    {col[row]}
                  </CheckRow>
                </div>
              ))}
              <div className="max-md:pl-6">
                {row === 0 && (
                  <Input size="md" value={data.boothExhibit} onChange={(e) => set({ boothExhibit: e.target.value })} placeholder="Specify booth exhibit" disabled={!has("Booth exhibit")} clearable={false} aria-label="Specify booth exhibit" />
                )}
                {row === 1 && (
                  <SelectV3 size="md" options={opts(...SALES_OFFICES)} value={data.salesOffice} onChange={(salesOffice) => set({ salesOffice })} placeholder="Select one" disabled={!has("Property Sites/ Sales Office")} aria-label="Property site or sales office" />
                )}
                {row === 2 && (
                  <Input size="md" value={data.otherSources} onChange={(e) => set({ otherSources: e.target.value })} placeholder="Specify other sources" disabled={!has("Other Sources")} clearable={false} aria-label="Specify other sources" />
                )}
              </div>
            </div>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-4">
        <p className="m-0 text-base font-medium leading-6 text-brand-500">Select all the locations and properties you are interested in *</p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TagPicker label="Location" options={LOCATIONS} value={data.locations} onChange={(locations) => set({ locations })} placeholder="Select locations" />
          <TagPicker label="Property" options={PROPERTIES} value={data.properties} onChange={(properties) => set({ properties })} placeholder="Select properties" />
        </div>
      </div>
    </div>
  );
}
