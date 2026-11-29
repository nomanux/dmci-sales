import type { ReactNode } from "react";
import logoSymbol from "../assets/logo-symbol.svg";
import logoText from "../assets/logo-text.svg";
import sendIcon from "../assets/icons/send-01-white.svg";

/**
 * Page frame for the client's application link flow: logo header, optional
 * "n/5 steps" progress, and a centred 1024px column.
 * Figma: DMCI-SID-Portal, "Customer Portal (Client)" TIS screens
 * (163747:145914, 163745:113304, 163745:117097, 163747:135723).
 */

export const TIS_STEPS = 5;

export const primaryBtn =
  "inline-flex h-10 cursor-pointer items-center justify-center gap-1 rounded-lg border-0 bg-[#06318a] px-3.5 text-sm font-semibold leading-5 text-white shadow-[0_1px_2px_rgba(10,13,18,0.05),inset_0_0_0_1px_rgba(10,13,18,0.18),inset_0_-2px_0_rgba(10,13,18,0.05)] hover:bg-[#052465] disabled:cursor-default disabled:bg-[#e5e7eb] disabled:text-[#9ca3af] disabled:shadow-none";
export const secondaryBtn =
  "inline-flex h-10 cursor-pointer items-center justify-center gap-1 rounded-lg border border-solid border-[#d1d5db] bg-white px-3.5 text-sm font-semibold leading-5 text-[#374151] hover:bg-[#f9fafb]";
export const tertiaryBtn =
  "inline-flex h-10 cursor-pointer items-center justify-center gap-1 rounded-lg border-0 bg-transparent px-3.5 text-sm font-semibold leading-5 text-[#052b78] hover:bg-[#f0f5ff]";

export function Logo() {
  return (
    <span className="flex items-end gap-1.5" aria-label="DMCI Homes">
      <img src={logoSymbol} alt="" width={23.287} height={32} className="block h-8 w-[23.287px]" />
      <img src={logoText} alt="" width={145.088} height={20.037} className="block h-[20.037px] w-[145.088px]" />
    </span>
  );
}

function ProgressBar({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex justify-center bg-white px-4 py-5">
      <div className="flex w-full max-w-[768px] flex-col gap-3">
        <p className="m-0 text-sm leading-5 text-[#111827]">
          {step}/{total} steps
        </p>
        <div
          role="progressbar"
          aria-label="Application progress"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={step}
          className="flex gap-1.5"
        >
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? "bg-[#0a4dd7]" : "bg-[#f3f4f6]"}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ApplyLayout({
  step,
  totalSteps = TIS_STEPS,
  children,
  footer,
}: {
  /** Shows the "n/total steps" progress bar. */
  step?: number;
  /** 5 for the Tenant Information Sheet, 8 for the Reservation Agreement. */
  totalSteps?: number;
  children: ReactNode;
  /** Rendered below the main column, full width (e.g. the privacy footer). */
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f9fafb] font-sans">
      <header className="border-0 border-b border-solid border-[#e9eaeb] bg-white px-4 lg:px-16">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center lg:px-8">
          <Logo />
        </div>
      </header>
      {step !== undefined && <ProgressBar step={step} total={totalSteps} />}
      <main className="flex flex-1 justify-center px-4 pb-5 pt-6">
        <div className="w-full max-w-[1024px]">{children}</div>
      </main>
      {footer}
    </div>
  );
}

/** White rounded section with the step heading and description. */
export function StepCard({ title, description, children }: { title?: string; description?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col items-center rounded-[20px] bg-white">
      {/* Steps that reuse a sales-app form show that form's own heading instead. */}
      {title && (
        <div className="flex w-full flex-col items-center px-5 py-5 text-center">
          <h1 className="m-0 pb-3 text-2xl font-bold leading-8 text-[#07389d]">{title}</h1>
          {description && <p className="m-0 max-w-[768px] text-base leading-6 text-[#374151]">{description}</p>}
        </div>
      )}
      <div className="flex w-full flex-col gap-16 px-5 pb-8 pt-5">{children}</div>
    </section>
  );
}

/** Previous / Save as draft / Next (or Submit on the last step). */
export function StepFooter({
  onPrevious,
  onSaveDraft,
  onNext,
  nextDisabled = false,
  submit = false,
  savedNote,
}: {
  onPrevious?: () => void;
  onSaveDraft: () => void;
  onNext: () => void;
  nextDisabled?: boolean;
  submit?: boolean;
  savedNote?: string | null;
}) {
  return (
    <div className="flex flex-col-reverse gap-3 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {onPrevious && (
          <button type="button" onClick={onPrevious} className={`${secondaryBtn} w-full sm:w-40`}>
            Previous
          </button>
        )}
      </div>
      <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:gap-4">
        {savedNote && (
          <span role="status" className="text-center text-sm leading-5 text-[#079455]">
            {savedNote}
          </span>
        )}
        <button type="button" onClick={onSaveDraft} className={`${tertiaryBtn} sm:w-40`}>
          Save as draft
        </button>
        <button type="button" onClick={onNext} disabled={nextDisabled} className={`${primaryBtn} sm:w-40`}>
          {submit && <img src={sendIcon} alt="" width={20} height={20} className="block size-5" />}
          {submit ? "Submit" : "Next"}
        </button>
      </div>
    </div>
  );
}
