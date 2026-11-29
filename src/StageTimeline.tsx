import type { ReactNode } from "react";
import { CheckIcon } from "./icons";

/**
 * Vertical timeline of steps: a navy check when done, a navy ring when in
 * progress (title and note in brand blue), a grey dot when not started, a red
 * ring when stopped. Used by Invite Details' "Link Activity".
 * Figma: DMCI-SID-Portal 163761:122405.
 */

export type StepState = "done" | "current" | "todo" | "stopped";
export interface TimelineStep {
  title: string;
  note: ReactNode;
  state: StepState;
}

export default function StageTimeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <ol className="m-0 list-none p-0">
      {steps.map((step, i) => {
        const next = steps[i + 1];
        return (
          <li key={step.title} className="relative flex gap-3 pb-5 last:pb-0">
            {/* Line to the next step: navy once that step has started. */}
            {next && (
              <span
                aria-hidden="true"
                className={`absolute bottom-0 left-[11px] top-6 w-[2px] ${next.state !== "todo" ? "bg-[#06318a]" : "bg-gray-200"}`}
              />
            )}
            <StepDot state={step.state} />
            <div className="flex min-w-0 flex-col">
              <span
                className={`text-sm font-medium ${step.state === "current" ? "text-primary-500" : step.state === "stopped" ? "text-error-700" : "text-gray-900"}`}
              >
                {step.title}
              </span>
              <span className={`text-sm ${step.state === "current" ? "text-primary-500" : "text-gray-600"}`}>{step.note}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function StepDot({ state }: { state: StepState }) {
  const label = { done: "Done", current: "In progress", todo: "Not started", stopped: "Stopped" }[state];
  const base = "relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full";
  if (state === "done")
    return (
      <span role="img" aria-label={label} className={`${base} bg-[#06318a] text-white`}>
        <CheckIcon className="h-3.5 w-3.5" />
      </span>
    );
  if (state === "current" || state === "stopped") {
    const color = state === "current" ? "#06318a" : "#d92d20";
    return (
      <span role="img" aria-label={label} className={`${base} border-2 bg-white`} style={{ borderColor: color }}>
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
      </span>
    );
  }
  return (
    <span role="img" aria-label={label} className={`${base} bg-gray-100`}>
      <span className="h-2 w-2 rounded-full bg-gray-300" />
    </span>
  );
}
