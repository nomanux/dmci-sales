import { useState } from "react";
import { AnimatePresence } from "motion/react";
import AdminLayout from "./AdminLayout";
import Badge from "./Badge";
import DocsInReviewDrawer from "./DocsInReviewDrawer";
import OriginalCopiesReview from "./OriginalCopiesReview";
import { STATUS_TONE, saveFindings, useDocsInApplications } from "./docsInData";
import { navigate } from "../router";
import backChevron from "../assets/icons/back-chevron.svg";

/**
 * One application's Docs-in documents at /mydmci/admin/docs-in/:tisNo.
 * Figma: DMCI-SID-Portal, "Docs-in Review / details" 164003:167894.
 */

const th = "h-11 border-0 border-b border-solid border-[#e9eaeb] bg-[#fafafa] px-5 text-left text-xs font-semibold leading-[18px] text-[#717680]";
const td = "h-11 border-0 border-b border-solid border-[#e9eaeb] px-5 text-sm leading-5 whitespace-nowrap";

export default function DocsInDetailsPage({ tisNo }: { tisNo: string }) {
  const applications = useDocsInApplications();
  const app = applications.find((a) => a.tisNo === tisNo);
  const [reviewing, setReviewing] = useState<string | null>(null);

  if (!app) {
    return (
      <AdminLayout active="docs-in" breadcrumb={["Dashboard", { label: "Docs-in Review", route: "admin/docs-in" }, tisNo]}>
        <p className="m-0 px-6 py-12 text-center text-sm text-[#717680]">No Docs-in application {tisNo}.</p>
      </AdminLayout>
    );
  }

  const total = app.documents.length;
  const sufficient = app.documents.filter((d) => d.status === "Sufficient").length;
  const doc = app.documents.find((d) => d.name === reviewing);

  return (
    <AdminLayout active="docs-in" breadcrumb={["Dashboard", { label: "Docs-in Review", route: "admin/docs-in" }, app.tisNo]}>
      <div className="flex flex-col gap-4 px-6 pb-6 pt-4">
        {/* Header: back, title, progress */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Back to Docs-in Review"
              onClick={() => navigate("admin/docs-in")}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-solid border-[#d5d7da] bg-white p-0 hover:bg-[#fafafa]"
            >
              <img src={backChevron} alt="" width={20} height={20} className="block size-5" />
            </button>
            <h1 className="m-0 text-xl font-semibold leading-[30px] text-[#181d27]">
              {app.tisNo} · {app.client}
            </h1>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <p className="m-0 text-sm font-medium leading-5 text-[#414651]">
              {sufficient} of {total} documents sufficient
            </p>
            <div
              role="progressbar"
              aria-label="Documents sufficient"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={sufficient}
              className="h-1.5 w-[200px] overflow-hidden rounded-full bg-[#e9eaeb]"
            >
              <div
                className="h-full rounded-full bg-[#17b26a] transition-[width] duration-300"
                style={{ width: `${(sufficient / total) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Documents */}
        <div className="overflow-x-auto rounded-xl border border-solid border-[#e9eaeb] bg-white">
          <table className="w-full min-w-[720px] table-fixed border-collapse">
            <colgroup>
              <col />
              <col />
              <col />
              <col style={{ width: 99 }} />
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className={th}>Document</th>
                <th scope="col" className={th}>Version</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={`${th} text-center`}>Action</th>
              </tr>
            </thead>
            <tbody>
              {app.documents.map((d) => (
                <tr key={d.name} className="hover:bg-[#fafafa] [&:last-child>td]:border-b-0">
                  <td className={`${td} font-medium text-[#181d27]`}>{d.name}</td>
                  <td className={`${td} text-[#535862]`}>{d.version}</td>
                  <td className={td}>
                    <Badge tone={STATUS_TONE[d.status]}>{d.status}</Badge>
                  </td>
                  <td className={`${td} px-2 text-center`}>
                    <button
                      type="button"
                      aria-label={`Review ${d.name}`}
                      onClick={() => setReviewing(d.name)}
                      className="inline-flex h-8 cursor-pointer items-center rounded-lg border-0 bg-transparent px-3 py-2 text-xs font-medium leading-[18px] text-[#10398e] hover:bg-[#f5f8ff]"
                    >
                      <span className="px-0.5">Review</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-[10px] border border-solid border-[#abefc6] bg-[#ecfdf3] px-4 py-3.5 text-sm leading-5 text-[#067647]">
          When all documents are sufficient: documents are attached in D365 and the customer is updated from Non-Client.
        </div>

        <OriginalCopiesReview tisNo={app.tisNo} />
      </div>

      <AnimatePresence>
        {doc && (
          <DocsInReviewDrawer
            key={doc.name}
            app={app}
            doc={doc}
            onClose={() => setReviewing(null)}
            onSave={(finding, remarks) => {
              saveFindings(app.tisNo, doc.name, finding, remarks);
              setReviewing(null);
            }}
          />
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
