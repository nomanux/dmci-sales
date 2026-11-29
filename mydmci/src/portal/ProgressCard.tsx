import Badge from "../admin/Badge";
import { STEPS } from "./portalData";
import markerDone from "../assets/icons/step-marker-done.svg";
import markerCurrent from "../assets/icons/step-marker-current.svg";
import markerTodo from "../assets/icons/step-marker-todo.svg";

/**
 * The 8-step application progress beside the tabs.
 * Figma: DMCI-SID-Portal, "Card/Progress" in "Lessee flow v2".
 */
export default function ProgressCard({ step }: { step: number }) {
  const done = step > STEPS.length;
  return (
    <section className="flex flex-col overflow-hidden rounded-xl border border-solid border-[#e9eaeb] bg-white">
      <div className="flex flex-col gap-0.5 bg-[#10398e] px-6 py-4">
        <h2 className="m-0 text-lg font-semibold leading-7 text-white">Progress</h2>
        <p className="m-0 text-sm leading-5 text-[#e8effe]">
          {done ? `All ${STEPS.length} steps done` : `Step ${step} of ${STEPS.length}`}
        </p>
      </div>
      <ol className="m-0 flex list-none flex-col p-6">
        {STEPS.map((s, i) => {
          const n = i + 1;
          const state = n < step ? "done" : n === step ? "current" : "todo";
          const last = n === STEPS.length;
          return (
            <li key={s.title} aria-current={state === "current" ? "step" : undefined} className="flex gap-3">
              <div className="flex shrink-0 flex-col items-center gap-1">
                {state === "current" ? (
                  <span className="relative block size-7">
                    <img src={markerCurrent} alt="" width={36} height={36} className="absolute -inset-1 block size-9 max-w-none" />
                  </span>
                ) : (
                  <img
                    src={state === "done" ? markerDone : markerTodo}
                    alt=""
                    width={28}
                    height={28}
                    className="block size-7"
                  />
                )}
                {!last && <span aria-hidden className={`w-0.5 flex-1 ${state === "done" ? "bg-[#10398e]" : "bg-[#e9eaeb]"}`} />}
              </div>
              <div className={`flex min-w-0 flex-1 flex-col items-start gap-0.5 pt-1 text-sm leading-5 ${last ? "" : "pb-5"}`}>
                <span className={`font-semibold ${state === "current" ? "text-[#10398e]" : "text-[#414651]"}`}>
                  {s.title}
                  <span className="sr-only">{state === "done" ? " (done)" : state === "current" ? " (current step)" : ""}</span>
                </span>
                <span className="text-[#535862]">{s.detail}</span>
                {state === "current" && <Badge tone="info">In progress</Badge>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
