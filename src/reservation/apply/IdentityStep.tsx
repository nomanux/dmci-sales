import { useRef, useState, type ReactNode } from "react";
import idExample1 from "../assets/id-examples/id-example-1.png";
import idExample2 from "../assets/id-examples/id-example-2.png";
import idExample3 from "../assets/id-examples/id-example-3.png";
import idExample4 from "../assets/id-examples/id-example-4.png";
import plusIcon from "../assets/icons/plus-brand-dark.svg";
import dotGray from "../assets/icons/dot-gray-4.svg";
import lockIcon from "../assets/icons/square-lock-01.svg";
import lightbulb from "../assets/icons/lightbulb-05.svg";
import maximize from "../assets/icons/maximize-02.svg";
import sun from "../assets/icons/sun.svg";
import textInput from "../assets/icons/text-input.svg";
import paint from "../assets/icons/paint.svg";
import creditCard from "../assets/icons/credit-card-01-brand.svg";
import trashWhite from "../assets/icons/trash-02-white.svg";
import Select from "../../Select";
import Input from "../../Input";
import DatePicker from "../../DatePicker";

/**
 * TIS step 1: upload a government ID.
 * Figma: DMCI-SID-Portal, "Client/Company Representative" (Verify Your Identity) 163747:145914;
 * uploaded state (ID preview + "ID information") 164005:157743.
 */

const ID_TYPES = [
  { value: "philsys", label: "PhilSys National ID" },
  { value: "umid", label: "UMID" },
  { value: "drivers", label: "Driver's license" },
  { value: "passport", label: "Passport" },
  { value: "prc", label: "PRC ID" },
  { value: "sss", label: "SSS ID" },
];

const EXAMPLES = [
  { src: idExample1, label: "Wrong: ID is tilted" },
  { src: idExample2, label: "Wrong: fingers cover the ID" },
  { src: idExample3, label: "Wrong: ID is cut off" },
  { src: idExample4, label: "Correct: whole ID, flat and clear" },
];

const TIPS = [
  { icon: maximize, title: "Visible corners", text: "Ensure all four corners of the ID are clearly visible within the frame." },
  { icon: sun, title: "No glare", text: "Turn off flash and avoid reflections or shadows that may hide details." },
  { icon: textInput, title: "Readable text", text: "Make sure all text is sharp, in focus, and easy to read." },
  { icon: paint, title: "Plain background", text: "Place the ID on a plain, solid-colored background to improve contrast and detection." },
];

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/jpg", "image/png"];

export default function IdentityStep({
  fileName,
  preview,
  onFile,
  onRemove,
}: {
  fileName: string | null;
  preview: string | null;
  onFile: (name: string, preview: string | null) => void;
  /** Clears the uploaded ID (the red trash button on the preview). */
  onRemove?: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const uploaded = !!fileName;
  // Details "read" from the card once it is uploaded; the lessee can correct them.
  const [idType, setIdType] = useState("philsys");
  const [idNumber, setIdNumber] = useState("1234-5678-9012");
  const [validUntil, setValidUntil] = useState<string>();
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function take(file: File | undefined) {
    if (!file) return;
    if (!TYPES.includes(file.type)) return setError("Upload a JPEG, JPG or PNG image.");
    if (file.size > MAX_BYTES) return setError("The file is larger than 5 MB.");
    setError(null);
    const reader = new FileReader();
    reader.onload = () => onFile(file.name, typeof reader.result === "string" ? reader.result : null);
    reader.onerror = () => onFile(file.name, null);
    reader.readAsDataURL(file);
  }

  return (
    <div className="flex flex-col gap-10">
      <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 md:grid-cols-4" aria-label="ID photo examples">
        {EXAMPLES.map((e) => (
          <li key={e.label}>
            <img src={e.src} alt={e.label} width={221} height={130} className="block h-auto w-full" />
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-10 md:flex-row md:items-start">
        <div className="flex flex-1 flex-col items-center gap-6">
          {uploaded ? (
            <div className="relative flex h-[360px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#07389d] bg-[#fdfdfd] px-6 py-4">
              {preview ? (
                <img src={preview} alt="Uploaded ID" className="block max-h-[259px] w-full max-w-[404px] rounded-md object-contain" />
              ) : (
                <span className="text-sm leading-5 text-[#535862]">{fileName}</span>
              )}
              <button
                type="button"
                aria-label="Remove uploaded ID"
                onClick={onRemove}
                className="absolute right-2.5 top-2.5 flex cursor-pointer items-center justify-center rounded-lg border-2 border-solid border-white/[0.12] bg-[#d92d20] p-2 shadow-[0_1px_2px_rgba(10,13,18,0.05),inset_0_0_0_1px_rgba(10,13,18,0.18),inset_0_-2px_0_rgba(10,13,18,0.05)] hover:bg-[#b42318] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f04438]/25"
              >
                <img src={trashWhite} alt="" width={20} height={20} className="block size-5" />
              </button>
            </div>
          ) : (
          <div
            role="button"
            tabIndex={0}
            aria-label="Upload your ID"
            onClick={() => input.current?.click()}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), input.current?.click())}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              take(e.dataTransfer.files[0]);
            }}
            className={`flex h-[360px] w-full cursor-pointer flex-col items-center justify-center gap-6 rounded-xl border border-dashed px-6 py-4 text-center outline-none focus-visible:ring-4 focus-visible:ring-[#0a4dd7]/20 ${
              dragging ? "border-[#0a4dd7] bg-[#e3ebfd]" : "border-[#6293f8] bg-[#f0f5ff]"
            }`}
          >
            <>
                <span className="flex size-10 items-center justify-center rounded-full bg-[#d4e1fc]">
                  <img src={plusIcon} alt="" width={20} height={20} className="block size-5" />
                </span>
                <span className="flex flex-col items-center gap-2">
                  <span className="text-lg font-semibold leading-7 text-[#111827]">
                    {fileName ? fileName : "Drag and drop your ID here"}
                  </span>
                  <span className="text-sm leading-5 text-[#535862]">
                    Or <span className="text-[#0a4dd7] underline">browse files</span> from your computer
                  </span>
                </span>
                <span className="flex items-center gap-[5px] px-3 py-0.5 text-sm font-medium leading-5 text-[#374151]">
                  JPEG, JPG or PNG
                  <img src={dotGray} alt="" width={4} height={4} className="block size-1" />
                  Max 5 MB
                </span>
            </>
          </div>
          )}
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png"
            tabIndex={-1}
            aria-hidden
            className="hidden"
            onChange={(e) => {
              take(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          {error ? (
            <p role="alert" className="m-0 text-sm leading-5 text-[#f04438]">
              {error}
            </p>
          ) : (
            <p className="m-0 flex items-center gap-2 text-sm font-medium leading-5 text-[#07389d]">
              <img src={lockIcon} alt="" width={18} height={18} className="block size-[18px]" />
              Make sure the ID is valid and not expired
            </p>
          )}
        </div>

        {uploaded ? (
          <aside className="flex flex-1 flex-col gap-6 rounded-xl bg-[#f9fafb] p-5">
            <h2 className="m-0 flex items-center gap-3 text-xl font-semibold leading-[30px] text-[#07389d]">
              <img src={creditCard} alt="" width={32} height={32} className="block size-8" />
              ID information
            </h2>
            <div className="flex flex-col gap-5">
              <IdField label="Government Issued ID">
                <Select size="md" aria-label="Government Issued ID" options={ID_TYPES} value={idType} onChange={setIdType} />
              </IdField>
              <IdField label="ID Number">
                <Input size="md" aria-label="ID Number" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} />
              </IdField>
              <IdField label="Valid Until">
                <DatePicker size="md" aria-label="Valid Until" placeholder="No expiration" value={validUntil} onChange={setValidUntil} />
              </IdField>
            </div>
          </aside>
        ) : (
        <aside className="flex flex-1 flex-col gap-4 rounded-xl bg-[#f9fafb] p-5">
          <h2 className="m-0 flex items-center gap-3 text-xl font-semibold leading-[30px] text-[#07389d]">
            <img src={lightbulb} alt="" width={32} height={32} className="block size-8" />
            Tips for success
          </h2>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {TIPS.map((t) => (
              <li key={t.title} className="flex gap-4 rounded-lg bg-white px-4 py-3">
                <img src={t.icon} alt="" width={24} height={24} className="mt-0.5 block size-6 shrink-0" />
                <span className="flex flex-col gap-2 text-sm leading-5">
                  <span className="font-semibold text-[#374151]">{t.title}</span>
                  <span className="text-[#4b5563]">{t.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </aside>
        )}
      </div>
    </div>
  );
}

function IdField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="flex gap-0.5 text-sm font-medium leading-5 text-[#374151]">
        {label}
        <span className="text-[#06318a]">*</span>
      </span>
      {children}
    </div>
  );
}
