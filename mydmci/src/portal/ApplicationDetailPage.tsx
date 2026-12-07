import Badge from "../admin/Badge";
import UnderlineTabs from "../admin/UnderlineTabs";
import PortalLayout from "./PortalLayout";
import ProgressCard from "./ProgressCard";
import RequirementsTab from "./RequirementsTab";
import ContractTab from "./ContractTab";
import OriginalCopiesTab from "./OriginalCopiesTab";
import { hrefFor, navigate } from "../router";
import { ACCOUNT_LABEL, useLesseeApplications } from "./portalData";
import chevronLeft from "../assets/icons/chevron-left-18.svg";

/**
 * One application in the lessee portal, at
 * /mydmci/applications/:tisNo[/lease-contract|/original-copies].
 * Figma: DMCI-SID-Portal, "Lessee flow v2_Application detail_*"
 * (164057:182788, 164057:182961, 164057:183148).
 */

export type DetailTab = "requirements" | "lease-contract" | "original-copies";

const TABS: { key: DetailTab; label: string }[] = [
  { key: "requirements", label: "Requirements" },
  { key: "lease-contract", label: "Lease contract" },
  { key: "original-copies", label: "Docs-in: Original Copies" },
];

/** Short type label used beside the title ("RTO" / "Leasing"). */
const TITLE_TYPE = { rto: "RTO", dmci: "Leasing", "non-dmci": "Leasing" } as const;

export default function ApplicationDetailPage({ tisNo, tab }: { tisNo: string; tab: DetailTab }) {
  const app = useLesseeApplications().find((a) => a.tisNo === tisNo);

  const breadcrumb = (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm leading-5">
      <a
        href={hrefFor("applications")}
        onClick={(e) => {
          e.preventDefault();
          navigate("applications");
        }}
        className="font-medium text-[#535862] no-underline hover:text-[#414651]"
      >
        Applications
      </a>
      <span aria-hidden className="text-[#535862]">
        /
      </span>
      <span aria-current="page" className="font-semibold text-[#10398e]">
        {tisNo}
      </span>
    </nav>
  );

  if (!app) {
    return (
      <PortalLayout active="applications">
        <div className="flex flex-col gap-6">
          {breadcrumb}
          <p className="m-0 py-12 text-center text-sm text-[#717680]">We could not find application {tisNo}.</p>
        </div>
      </PortalLayout>
    );
  }

  const go = (key: DetailTab) => navigate(key === "requirements" ? `applications/${tisNo}` : `applications/${tisNo}/${key}`);

  return (
    <PortalLayout active="applications">
      <div className="flex flex-col gap-6">
        {breadcrumb}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-label="Back to applications"
            onClick={() => navigate("applications")}
            className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-solid border-[#d5d7da] bg-white p-0 hover:bg-[#fafafa]"
          >
            <img src={chevronLeft} alt="" width={18} height={18} className="block size-[18px]" />
          </button>
          <h1 className="m-0 text-2xl font-semibold leading-8 text-[#181d27]">
            {app.tisNo} · {app.project}, {app.unit}
          </h1>
          <Badge tone="gray">{TITLE_TYPE[app.track]}</Badge>
          <Badge tone="brand">{ACCOUNT_LABEL[app.account]}</Badge>
        </div>

        <div className="flex flex-col items-start gap-6 lg:flex-row">
          <div className="w-full min-w-0 flex-1 overflow-hidden rounded-xl border border-solid border-[#e9eaeb] bg-white">
            <UnderlineTabs label="Application sections" tabs={TABS} value={tab} onChange={go} />
            <div role="tabpanel" aria-label={TABS.find((t) => t.key === tab)?.label}>
              {tab === "requirements" && <RequirementsTab app={app} />}
              {tab === "lease-contract" && <ContractTab app={app} />}
              {tab === "original-copies" && <OriginalCopiesTab app={app} />}
            </div>
          </div>
          <div className="w-full shrink-0 lg:w-[320px]">
            <ProgressCard step={app.step} />
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
