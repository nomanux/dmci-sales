import { useRef, type ReactNode } from "react";
import alertCircleError from "../assets/icons/alert-circle-error-20.svg";
import alertCircleBrand from "../assets/icons/alert-circle-brand-20.svg";
import infoCircle from "../assets/icons/info-circle-brand.svg";

/**
 * Small building blocks shared by the lessee portal screens.
 * Figma: DMCI-SID-Portal, "Lessee flow v2" (164388:133691).
 */

const PILL_TONES = {
  success: "border-[#079455] bg-[#dcfae6] text-[#079455]",
  info: "border-[#10398e] bg-[#e8effe] text-[#10398e]",
  error: "border-[#f04438] bg-[#fef3f2] text-[#d92d20]",
  gray: "border-[#d5d7da] bg-[#f5f5f5] text-[#414651]",
  warning: "border-[#dc6803] bg-[#fef0c7] text-[#dc6803]",
} as const;

export type PillTone = keyof typeof PILL_TONES;

/** Figma "Lessee/Status badge" (163889:93729): the larger outlined status pill. */
export function StatusPill({ tone, children }: { tone: PillTone; children: string }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border border-solid px-2.5 py-0.5 text-sm font-medium leading-5 ${PILL_TONES[tone]}`}
    >
      {children}
    </span>
  );
}

/** Red "needs your action" alert or brand-blue notice. */
export function Alert({
  tone,
  title,
  children,
  compact = false,
}: {
  tone: "error" | "brand";
  title?: string;
  children: ReactNode;
  /** Smaller icon and padding, as used inside cards. */
  compact?: boolean;
}) {
  const error = tone === "error";
  const icon = compact ? infoCircle : error ? alertCircleError : alertCircleBrand;
  const size = compact ? 18 : 20;
  return (
    <div
      role={error ? "alert" : "note"}
      className={`flex items-start border border-solid text-sm leading-5 ${
        compact ? "gap-2.5 rounded-[10px] px-4 py-2.5" : "gap-3 rounded-lg px-4 py-3"
      } ${error ? "border-[#d92d20] bg-[#fef3f2] text-[#d92d20]" : "border-[#10398e] bg-[#e8effe] text-[#10398e]"}`}
    >
      <img src={icon} alt="" width={size} height={size} className="block shrink-0" style={{ width: size, height: size }} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {title && <p className="m-0 font-semibold">{title}</p>}
        <p className="m-0">{children}</p>
      </div>
    </div>
  );
}

/** Card with the solid brand header strip. */
export function BrandCard({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`flex flex-col overflow-hidden rounded-xl border border-solid border-[#e9eaeb] bg-white ${className}`}>
      <h3 className="m-0 flex h-[52px] items-center bg-[#10398e] px-5 text-base font-semibold leading-6 text-white">{title}</h3>
      {children}
    </section>
  );
}

const button = "inline-flex h-9 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg px-3 text-sm font-semibold leading-5";
export const primaryButton = `${button} border-0 bg-[#10398e] text-white shadow-[0_1px_2px_rgba(10,13,18,0.05),inset_0_0_0_1px_rgba(10,13,18,0.18),inset_0_-2px_0_rgba(10,13,18,0.05)] hover:bg-[#0a255c] disabled:cursor-default disabled:bg-[#e9eaeb] disabled:text-[#a4a7ae] disabled:shadow-none`;
export const secondaryButton = `${button} border border-solid border-[#d5d7da] bg-white text-[#414651] shadow-[0_1px_2px_rgba(10,13,18,0.05)] hover:bg-[#fafafa] disabled:cursor-default disabled:text-[#a4a7ae]`;

/** A button that opens the file picker and reports the chosen file. */
export function UploadButton({
  label = "Upload",
  variant = "primary",
  srLabel,
  onFile,
}: {
  label?: string;
  variant?: "primary" | "secondary";
  /** Accessible name, e.g. "Upload Valid IDs". */
  srLabel: string;
  onFile: (file: File) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        type="button"
        aria-label={srLabel}
        onClick={() => input.current?.click()}
        className={variant === "primary" ? primaryButton : secondaryButton}
      >
        {label}
      </button>
      <input
        ref={input}
        type="file"
        accept=".pdf,image/*"
        tabIndex={-1}
        aria-hidden
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = "";
        }}
      />
    </>
  );
}
