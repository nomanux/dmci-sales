import Layout from "./Layout";
import { ChevronLeftIcon } from "./icons";
import { useNavigation } from "./NavigationContext";
import { STAGES, TIS_LIST, UNIT_STATUS_STYLES, stageNote, type StageState } from "./tisData";

/**
 * TisDetails — one TIS from RTO & Leasing › TIS: where the lease is (the seven
 * stages, numbered), plus the lease terms and the
 * client's contact details.
 * Figma: DMCI-SID-Portal, "Seller Portal_RTO & Leasing_TIS Details_v2" 163916:128656
 * (numbered steps).
 */

export default function TisDetails() {
  const { route, navigate } = useNavigation();
  const tis = TIS_LIST.find((t) => t.tisNo === route.itemId) ?? TIS_LIST[1];
  const backToList = () => navigate({ screen: "tis" });

  const leaseRows = [
    ["Unit", tis.unit],
    ["Parking", tis.lease.parking],
    ["Dress-up", tis.lease.dressUp],
    ["Term", tis.lease.term],
    ["Lease Start", tis.lease.start],
    ["Lease Rate", tis.lease.rate],
  ];
  const clientRows = [
    ["Email", tis.email],
    ["Mobile", tis.mobile],
  ];

  return (
    <Layout
      active="rto-leasing"
      activeSubItem="TIS"
      breadcrumb={[
        { label: "Dashboard", onClick: () => navigate({ screen: "dashboard" }) },
        { label: "RTO & Leasing" },
        { label: "TIS", onClick: backToList },
        { label: tis.tisNo },
      ]}
      orgBadge
    >
      <div className="flex w-full flex-col gap-3 px-3 md:px-5 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-label="Back to TIS list"
            onClick={backToList}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">
            {tis.tisNo} · {tis.client}
          </h1>
          <span className="inline-flex rounded-full border border-[#98b9ff] bg-[#f0f5ff] px-2.5 py-0.5 text-sm font-medium text-primary-500">
            {tis.type}
          </span>
          <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-sm font-medium ${UNIT_STATUS_STYLES[tis.unitStatus]}`}>
            {tis.unitStatus}
          </span>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="card overflow-hidden">
            <h2 className="border-b border-gray-200 px-3 md:px-5 py-3 text-base font-semibold text-gray-900">Progress</h2>
            <ol className="m-0 list-none px-3 md:px-5 py-1">
              {STAGES.map((stage, i) => {
                const state = tis.progress[i];
                return (
                  <li key={stage} className="flex gap-3 border-b border-gray-100 py-3 last:border-b-0">
                    <StepNumber n={i + 1} state={state} />
                    <div className="flex min-w-0 flex-col">
                      <span className={`text-sm font-medium ${state === "stopped" ? "text-error-700" : "text-gray-900"}`}>{stage}</span>
                      <span className="text-sm text-gray-600">{stageNote(i, state, tis)}</span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <div className="flex flex-col gap-5">
            <DetailCard title="Lease Details" rows={leaseRows} />
            <DetailCard title="Client" rows={clientRows} />
          </div>
        </div>
      </div>
    </Layout>
  );
}

/** Numbered step marker: navy when done, light blue in progress, grey not started, red stopped. */
function StepNumber({ n, state }: { n: number; state: StageState }) {
  const label = { done: "Done", current: "In progress", todo: "Not started", stopped: "Stopped" }[state];
  const style = {
    done: "bg-[#06318a] text-white",
    current: "bg-[#8cadf2] text-[#06318a]",
    todo: "bg-gray-100 text-gray-500",
    stopped: "bg-[#d92d20] text-white",
  }[state];
  return (
    <span
      role="img"
      aria-label={`Step ${n}: ${label}`}
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${style}`}
    >
      {n}
    </span>
  );
}

function DetailCard({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <section className="card px-3 md:px-4 py-4">
      <h2 className="mb-2 text-base font-semibold text-gray-900">{title}</h2>
      <dl className="m-0">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-3 border-b border-gray-100 py-3 last:border-b-0">
            <dt className="text-xs text-gray-600">{k}</dt>
            <dd className="m-0 text-right text-sm text-gray-900">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
