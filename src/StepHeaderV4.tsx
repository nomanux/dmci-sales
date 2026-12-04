import { createContext, useContext, type ReactNode } from "react";
import type { Building03Icon } from "hugeicons-react";

/**
 * "banner" (default): the v4 page title (step number, title, description).
 * "system": the current system's plain centred title and subtitle, used when
 * the page shows its own top stepper (e.g. the MyDMCI lessee RA form).
 */
export const StepHeaderStyleContext = createContext<"banner" | "system">("banner");

/**
 * RA form step header, set like an editorial page title: a large outlined
 * step number in brand blue ("01"…"08"), a thin divider, then the title and
 * description. No banner, gradient or progress ring: the sidebar (desktop)
 * and the step bar (mobile) already show progress, so the number only gives
 * each step its identity. Drop-in for StepHeader (same title / children /
 * className), plus `step`.
 */
const TOTAL = 8;

export default function StepHeaderV3({
  title,
  step,
  children,
  className = "",
  plain = false,
  hideStep = false,
  total = TOTAL,
}: {
  title: string;
  step: number;
  children?: ReactNode;
  className?: string;
  /** Title and one line, no step number: the sidebar already shows the step. */
  plain?: boolean;
  /** Drop the "Step N of 8" line: the sidebar already shows it. */
  hideStep?: boolean;
  /** Steps in the flow (8). */
  total?: number;
  /** No longer drawn (the header shows the step number); kept so callers still compile. */
  icon?: typeof Building03Icon;
}) {
  const style = useContext(StepHeaderStyleContext);
  if (style === "system") {
    return (
      <div className={`flex flex-col items-center py-5 text-center ${className}`}>
        <h1 className="m-0 pb-3 text-2xl font-bold leading-8 text-[#07389d]">{title}</h1>
        {children && <p className="m-0 max-w-[768px] text-base leading-6 text-[#374151]">{children}</p>}
      </div>
    );
  }
  if (plain) {
    return (
      <div className={className}>
        <h1 className="m-0 text-xl font-semibold leading-7 tracking-[-0.01em] text-gray-900">{title}</h1>
        {children && <p className="m-0 mt-1 text-sm leading-5 text-gray-600">{children}</p>}
      </div>
    );
  }
  const number = String(step).padStart(2, "0");
  return (
    <div className={className}>
      {/* md:pt-4 lines the header up with the sidebar's "Reservation" row. */}
      <div className="flex items-center gap-5 md:pt-4">
        {/* Outlined numeral: decorative, the step is announced by the sidebar / step bar.
            Phones skip the numeral, divider and title: the step bar right above
            already names the step, so only the description is left as an intro. */}
        <span
          aria-hidden="true"
          className="hidden flex-shrink-0 select-none text-[48px] font-bold leading-none tracking-[-0.04em] text-transparent tabular-nums md:block"
          style={{ WebkitTextStroke: "1.25px #0a4de0" }}
        >
          {number}
        </span>
        <span aria-hidden="true" className="hidden h-12 w-px flex-shrink-0 self-center bg-gray-300 md:block" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {!hideStep && (
            <p className="m-0 hidden text-xs font-semibold uppercase leading-4 tracking-[0.06em] text-brand-400 md:block">
              Step {step} of {total}
            </p>
          )}
          {/* sr-only on phones keeps the page's heading for screen readers. */}
          <h1 className="sr-only m-0 text-2xl font-semibold leading-8 tracking-[-0.02em] text-gray-900 md:not-sr-only">{title}</h1>
          {children && <p className="m-0 text-sm leading-5 text-gray-600">{children}</p>}
        </div>
      </div>
    </div>
  );
}
