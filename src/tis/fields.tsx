import { useId, useRef, useState, type ReactNode } from "react";
import Checkbox from "../Checkbox";
import plusIcon from "../reservation/assets/icons/plus-brand-dark.svg";

/** Shared pieces for the TIS steps, moved here from the CRF form: checkbox row and ID drop zone. */

/** Checkbox with its label, e.g. the privacy agreement. */
export function CheckRow({
  checked,
  onChange,
  children,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-2 text-sm leading-5 text-gray-700">
      <Checkbox id={id} checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="mt-0.5" />
      <span>{children}</span>
    </label>
  );
}

export type IdImage = { name: string; preview: string } | null;

const MAX_BYTES = 5 * 1024 * 1024;

/** Dashed drop zone for an ID photo (JPEG, JPG or PNG, max 5 MB); shows the photo once added. */
export function IdDropzone({ title, value, onChange }: { title: string; value: IdImage; onChange: (v: IdImage) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  const take = (file: File | undefined) => {
    if (!file) return;
    if (!/^image\/(jpe?g|png)$/.test(file.type)) return setError("Use a JPEG, JPG or PNG file.");
    if (file.size > MAX_BYTES) return setError("The file is over 5 MB.");
    setError(null);
    const reader = new FileReader();
    reader.onload = () => onChange({ name: file.name, preview: String(reader.result) });
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-gray-50 p-4">
      <p className="m-0 text-sm font-semibold leading-5 text-gray-900">{title}</p>
      {value ? (
        <div className="flex items-center gap-4 rounded-xl border border-solid border-gray-200 bg-white p-3">
          <img src={value.preview} alt={title} className="h-20 w-32 rounded-md object-cover" />
          <span className="min-w-0 flex-1 truncate text-sm text-gray-700">{value.name}</span>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="cursor-pointer rounded-lg border-0 bg-transparent px-3 py-2 text-sm font-semibold text-error-600 hover:bg-error-50"
          >
            Remove
          </button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
          onDragOver={(e) => (e.preventDefault(), setOver(true))}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            take(e.dataTransfer.files[0]);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center ${
            over ? "border-brand-400 bg-brand-25" : "border-[#a4bcf3] bg-[#f0f5ff]"
          }`}
        >
          <span className="grid size-8 place-items-center rounded-full bg-[#d4e1fc]">
            <img src={plusIcon} alt="" width={16} height={16} className="block size-4" />
          </span>
          <span className="text-base font-semibold leading-6 text-gray-900">Drag and drop your ID here</span>
          <span className="text-sm leading-5 text-gray-600">
            Or <span className="font-medium text-brand-500 underline">browse files</span> from your computer
          </span>
          <span className="pt-2 text-sm leading-5 text-gray-700">JPEG, JPG or PNG • Max 5 MB</span>
        </div>
      )}
      {error && <p className="m-0 text-sm text-error-600">{error}</p>}
      <input ref={inputRef} type="file" accept="image/jpeg,image/png" hidden onChange={(e) => (take(e.target.files?.[0]), (e.target.value = ""))} />
    </div>
  );
}
