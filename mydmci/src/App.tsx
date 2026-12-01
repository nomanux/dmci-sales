import { useEffect } from "react";
import { navigate, useRoute } from "./router";
import RtoApplicationsPage from "./admin/RtoApplicationsPage";
import TisDetailsPage from "./admin/TisDetailsPage";
import CreateLinkPage from "./admin/CreateLinkPage";
import ReservationOpsPage from "./admin/ReservationOpsPage";
import DocsInReviewPage from "./admin/DocsInReviewPage";
import DocsInDetailsPage from "./admin/DocsInDetailsPage";
import CreditReviewPage from "./admin/CreditReviewPage";
import LeaseContractsPage from "./admin/LeaseContractsPage";
import TurnoverSchedulePage from "./admin/TurnoverSchedulePage";
import DashboardPage from "./portal/DashboardPage";
import MailPage from "./mail/MailPage";
import ApplyLandingPage from "./apply/ApplyLandingPage";
import PrivacyPage from "./apply/PrivacyPage";
import TisFormPage from "./apply/TisFormPage";
import SubmittedPage from "./apply/SubmittedPage";
import ReservationStubPage from "./apply/ReservationStubPage";
import PaymentPage from "./apply/PaymentPage";
import PaymentSuccessPage from "./apply/PaymentSuccessPage";
import PaymentReceiptDocument from "./apply/PaymentReceiptDocument";
import AccountSetupPage from "./apply/AccountSetupPage";
import ApplicationsPage from "./portal/ApplicationsPage";
import ApplicationDetailPage, { type DetailTab } from "./portal/ApplicationDetailPage";

/**
 * MyDMCI routes (under /mydmci/):
 *
 * Client onboarding
 *   mail                             The application link email, shown in a mail inbox
 *   apply/:code                      Where the email's link lands ("You are invited to apply")
 *   apply/:code/privacy              Privacy Policy & Identity Verification
 *   apply/:code/form/:step           Tenant Information Sheet, steps 1-5
 *   apply/:code/submitted            After submit (TIS email sent to the mail page)
 *   reservation/:code                Reservation Agreement (RAFormV4, system layout)
 *   payment/:code                    Reservation payment (choose type and gateway)
 *   payment/:code/success            After payment: online receipt, or manual "submitted for confirmation"
 *   payment/:code/receipt            The downloadable receipt document (online payment); opens the print dialog
 *   account/:code/setup              Set up your myDMCIHomes account (password), then dashboard
 *
 * Lessee portal
 *   dashboard                        Lessee dashboard (portal home)
 *   applications                     Your applications
 *   applications/:tisNo              Application detail, Requirements tab
 *   applications/:tisNo/lease-contract | /original-copies   other tabs
 *
 * Admin
 *   admin               RTO Applications list
 *   admin/rto/:tisNo    TIS details
 *   admin/create-link   Create Application Link
 *   admin/reservation-ops  Reservation Operations
 *   admin/docs-in       Docs-in Review list
 *   admin/docs-in/:tisNo  Docs-in documents for one application
 *   admin/credit-review Credit Review list (CI result drawer)
 *   admin/lease-contracts  Lease Contracts list (contract drawer)
 *   admin/turnover      Turnover Schedule list (turnover date drawer)
 * Unknown admin/* routes go to admin; anything else goes to the dashboard.
 */
export default function App() {
  const route = useRoute();
  const detail = route.match(/^admin\/rto\/([^/]+)$/);
  const docsInDetail = route.match(/^admin\/docs-in\/([^/]+)$/);
  const portalDetail = route.match(/^applications\/([^/]+)(?:\/(lease-contract|original-copies))?$/);
  const applyCode = route.match(/^apply\/([^/]+)$/);
  const applyPage = route.match(/^apply\/([^/]+)\/(privacy|submitted)$/);
  const tisStep = route.match(/^apply\/([^/]+)\/form\/([1-5])$/);
  const reservation = route.match(/^reservation\/([^/]+)$/);
  const payment = route.match(/^payment\/([^/]+)(\/success|\/receipt)?$/);
  const accountSetup = route.match(/^account\/([^/]+)\/setup$/);
  const known =
    route === "mail" ||
    Boolean(applyCode || applyPage || tisStep || reservation || payment || accountSetup) ||
    route === "dashboard" ||
    route === "applications" ||
    Boolean(portalDetail) ||
    route === "admin" ||
    route === "admin/create-link" ||
    route === "admin/reservation-ops" ||
    route === "admin/docs-in" ||
    route === "admin/credit-review" ||
    route === "admin/lease-contracts" ||
    route === "admin/turnover" ||
    Boolean(detail) ||
    Boolean(docsInDetail);

  useEffect(() => {
    if (!known) navigate(route.startsWith("admin") ? "admin" : "dashboard", { replace: true });
  }, [known, route]);

  useEffect(() => {
    // Admin pages scroll inside <main>; the portal scrolls the window.
    document.querySelector("main")?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }, [route]);

  if (route === "mail") return <MailPage />;
  if (applyCode) return <ApplyLandingPage code={applyCode[1]} />;
  if (applyPage?.[2] === "privacy") return <PrivacyPage code={applyPage[1]} />;
  if (applyPage?.[2] === "submitted") return <SubmittedPage code={applyPage[1]} />;
  if (tisStep) return <TisFormPage key={tisStep[2]} code={tisStep[1]} step={Number(tisStep[2])} />;
  if (reservation) return <ReservationStubPage code={reservation[1]} />;
  if (payment?.[2] === "/receipt") return <PaymentReceiptDocument code={payment[1]} />;
  if (payment) return payment[2] ? <PaymentSuccessPage code={payment[1]} /> : <PaymentPage code={payment[1]} />;
  if (accountSetup) return <AccountSetupPage code={accountSetup[1]} />;
  if (route === "dashboard") return <DashboardPage />;
  if (route === "applications") return <ApplicationsPage />;
  if (portalDetail) {
    return <ApplicationDetailPage tisNo={portalDetail[1]} tab={(portalDetail[2] as DetailTab | undefined) ?? "requirements"} />;
  }
  if (route === "admin/create-link") return <CreateLinkPage />;
  if (route === "admin/reservation-ops") return <ReservationOpsPage />;
  if (route === "admin/docs-in") return <DocsInReviewPage />;
  if (route === "admin/credit-review") return <CreditReviewPage />;
  if (route === "admin/lease-contracts") return <LeaseContractsPage />;
  if (route === "admin/turnover") return <TurnoverSchedulePage />;
  if (docsInDetail) return <DocsInDetailsPage tisNo={docsInDetail[1]} />;
  if (detail) return <TisDetailsPage tisNo={detail[1]} />;
  return <RtoApplicationsPage />;
}
