import { useState } from "react";
import Badge from "../admin/Badge";
import PortalLayout from "./PortalLayout";
import { navigate } from "../router";
import { TYPE_LABEL, formatDate, nextAction, useLesseeApplications, type PortalApplication } from "./portalData";
import { primaryButton, secondaryButton } from "./ui";

/**
 * The lessee's applications at /mydmci/applications.
 * Figma: DMCI-SID-Portal, "Lessee flow v2_Applications" 164057:182698.
 */

const th = "bg-[#fafafa] px-2 py-3 text-left text-xs font-medium uppercase leading-[18px] text-[#414651] first:pl-6 last:pr-6";
const td = "border-0 border-t border-solid border-[#e9eaeb] px-2 py-3.5 text-sm leading-5 first:pl-6 last:pr-6";

function matches(app: PortalApplication, q: string) {
  if (!q) return true;
  const s = q.toLowerCase();
  return [app.tisNo, app.project, app.unit, TYPE_LABEL[app.track], app.stage].some((v) => v.toLowerCase().includes(s));
}

export default function ApplicationsPage() {
  const applications = useLesseeApplications();
  const [query, setQuery] = useState("");
  const rows = applications.filter((a) => matches(a, query.trim()));

  return (
    <PortalLayout active="applications">
      <div className="flex flex-col gap-6">
        <h1 className="m-0 text-2xl font-semibold leading-8 text-[#181d27]">Applications</h1>

        <section className="overflow-hidden rounded-xl border border-solid border-[#e9eaeb] bg-white">
          <div className="flex flex-wrap items-center gap-4 px-6 py-5">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <h2 className="m-0 text-lg font-semibold leading-7 text-[#181d27]">Your applications</h2>
              <p className="m-0 text-sm leading-5 text-[#414651]">Open an application to see what to do next.</p>
            </div>
            <label className="flex h-10 w-full items-center rounded-lg border border-solid border-[#d5d7da] bg-white px-3 focus-within:border-[#2b68e5] sm:w-[280px]">
              <span className="sr-only">Search applications</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                className="min-w-0 flex-1 border-0 bg-transparent p-0 text-base leading-6 text-[#181d27] outline-none placeholder:text-[#535862]"
              />
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] table-fixed border-collapse">
              <colgroup>
                <col style={{ width: 110 + 32 }} />
                <col style={{ width: 200 + 16 }} />
                <col style={{ width: 160 + 16 }} />
                <col style={{ width: 120 + 16 }} />
                <col style={{ width: 170 + 16 }} />
                <col />
                <col style={{ width: 100 + 32 }} />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col" className={`${th} border-0 border-t border-solid border-[#e9eaeb]`}>Application</th>
                  <th scope="col" className={`${th} border-0 border-t border-solid border-[#e9eaeb]`}>Type</th>
                  <th scope="col" className={`${th} border-0 border-t border-solid border-[#e9eaeb]`}>Property</th>
                  <th scope="col" className={`${th} border-0 border-t border-solid border-[#e9eaeb]`}>Submitted</th>
                  <th scope="col" className={`${th} border-0 border-t border-solid border-[#e9eaeb]`}>Stage</th>
                  <th scope="col" className={`${th} border-0 border-t border-solid border-[#e9eaeb]`}>Next step</th>
                  <th scope="col" className={`${th} border-0 border-t border-solid border-[#e9eaeb] text-right`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((app) => {
                  const action = nextAction(app);
                  const done = app.step > 8;
                  return (
                    <tr key={app.tisNo}>
                      <td className={`${td} whitespace-nowrap font-medium text-[#181d27]`}>{app.tisNo}</td>
                      <td className={td}>
                        <Badge tone="gray">{TYPE_LABEL[app.track]}</Badge>
                      </td>
                      <td className={`${td} whitespace-nowrap text-[#414651]`}>
                        {app.project} · {app.unit}
                      </td>
                      <td className={`${td} whitespace-nowrap text-[#414651]`}>{formatDate(app.submitted)}</td>
                      <td className={td}>
                        <Badge tone={done ? "success" : "info"}>{app.stage}</Badge>
                      </td>
                      <td className={`${td} ${action ? "font-medium text-[#d92d20]" : "text-[#414651]"}`}>
                        {action ?? (done ? "None" : "No action needed")}
                      </td>
                      <td className={`${td} text-right`}>
                        <button
                          type="button"
                          aria-label={`${action ? "Continue" : "View"} ${app.tisNo}`}
                          onClick={() => navigate(`applications/${app.tisNo}`)}
                          className={action ? primaryButton : secondaryButton}
                        >
                          {action ? "Continue" : "View"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={7} className={`${td} py-12 text-center text-[#717680]`}>
                      No applications match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="m-0 border-0 border-t border-solid border-[#e9eaeb] px-6 py-3.5 text-sm leading-5 text-[#535862]">
            Showing {rows.length} of {applications.length} applications
          </p>
        </section>
      </div>
    </PortalLayout>
  );
}
