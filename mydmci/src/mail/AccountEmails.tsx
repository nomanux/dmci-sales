import type { ReactNode } from "react";
import { hrefFor, navigate } from "../router";
import { longDate, type Invite } from "../invite";
import type { TisDraft } from "../apply/tisData";
import logoSymbol from "../assets/logo-symbol.svg";
import logoText from "../assets/logo-text.svg";
import divider from "../assets/icons/email-divider.svg";

/**
 * Emails sent after the reservation payment:
 *   AccountSetupEmail:   Figma "After Successful Reservation Payment_Set myDMCI Account" 163823:92269
 *   AccountCreatedEmail: Figma "onboarding email template" 163904:136911
 * And after a manual payment is submitted:
 *   ManualPaymentSubmittedEmail: Figma "Manual payment request submitted — Pending Treasury verification" 163904:136066
 */

const CLIENT_FIRST_NAME = "John";

function EmailFrame({ children, year, footerNote }: { children: ReactNode; year: string; footerNote?: string }) {
  return (
    <article className="mx-auto w-full max-w-[640px] bg-white p-4 font-sans sm:p-8">
      <header className="p-6">
        <span className="flex items-end gap-1.5" aria-label="DMCI Homes">
          <img src={logoSymbol} alt="" width={23.287} height={32} className="block h-8 w-[23.287px]" />
          <img src={logoText} alt="" width={145.088} height={20.037} className="block h-[20.037px] w-[145.088px]" />
        </span>
      </header>
      <div className="flex flex-col gap-6 px-6 py-8 text-base leading-6 text-[#535862]">{children}</div>
      <footer className="flex flex-col items-center gap-8 px-6 py-8 text-center text-sm leading-5 text-[#535862]">
        <img src={divider} alt="" width={528} height={1} className="block h-px w-full" />
        <p className="m-0">
          {footerNote ??
            "You are receiving this mail because you registered to join the myDMCIHomes platform as a user or a creator. This also shows that you agree to our Terms of use and Privacy Policies."}
        </p>
        <p className="m-0">© {year} myDMCIHomes. All rights reserved.</p>
      </footer>
    </article>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="m-0 text-base leading-6">
      <span className="font-semibold text-[#1448b3]">{label}:</span> <span className="text-[#414651]">{children}</span>
    </p>
  );
}

function EmailButton({ route, children, className = "" }: { route: string; children: string; className?: string }) {
  return (
    <a
      href={hrefFor(route)}
      onClick={(e) => {
        e.preventDefault();
        navigate(route);
      }}
      className={`inline-flex h-9 w-fit items-center justify-center rounded-lg bg-[#10398e] px-3.5 text-sm font-semibold leading-5 text-white no-underline shadow-[0_1px_2px_rgba(10,13,18,0.05),inset_0_0_0_1px_rgba(10,13,18,0.18),inset_0_-2px_0_rgba(10,13,18,0.05)] hover:bg-[#0a255c] ${className}`}
    >
      {children}
    </a>
  );
}

function Signature() {
  return (
    <p className="m-0">
      Best Regards,
      <br />
      <span className="font-medium text-[#1448b3]">myDMCIHomes Team</span>
    </p>
  );
}

function addDaysIso(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function AccountSetupEmail({ invite, draft, sentOn }: { invite: Invite; draft: TisDraft; sentOn: string }) {
  const registeredOn = draft.submittedOn ?? sentOn;
  return (
    <EmailFrame year={sentOn.slice(0, 4)}>
      <div>
        <p className="m-0 mb-5 text-xl font-medium leading-[30px] text-[#181d27]">Hi {CLIENT_FIRST_NAME},</p>
        <p className="m-0">
          Feels real good to see you here! You are now officially a part of DMCI Homes' list of clients. Please be guided by your
          registration details below:
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <p className="m-0">Your registration details:</p>
        <Detail label="Client Registration No.">{draft.registrationNo ?? "CRN-000000"}</Detail>
        <Detail label="Registered by Agent">{invite.seller}</Detail>
        <Detail label="Registered on">{longDate(registeredOn)}</Detail>
        <Detail label="Valid Until">{longDate(addDaysIso(registeredOn, 30))}</Detail>
      </div>
      <div className="flex flex-col gap-3">
        <p className="m-0 text-xl font-medium leading-[30px] text-[#181d27]">Next step: Set up your myDMCIHomes account</p>
        <p className="m-0">
          Click the button below to set up your myDMCIHomes account and create your password. Once your account is ready, you can sign in
          securely whenever you need to.
        </p>
      </div>
      <EmailButton route={`account/${invite.code}/setup`}>Set Up myDMCIHomes Account</EmailButton>
      <p className="m-0">
        We're excited to have you as part of the DMCI Homes family. If you have any questions or need assistance, please do not hesitate to
        contact our support team.
      </p>
      <Signature />
    </EmailFrame>
  );
}

/** One "Label: value" line of the onboarding email, in the Figma 163904:136911 colours. */
function AccountLine({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="m-0 text-base leading-6">
      <span className="font-semibold text-[#07389d]">{label}:</span> <span className="font-medium text-[#374151]">{children}</span>
    </p>
  );
}

/** Sent when the client creates their password. Figma "onboarding email template" 163904:136911. */
export function AccountCreatedEmail({ invite, sentOn }: { invite: Invite; sentOn: string }) {
  return (
    <EmailFrame year={sentOn.slice(0, 4)}>
      <div className="flex flex-col gap-6 text-[#4b5563]">
        <div>
          <p className="m-0 mb-5 text-xl font-medium leading-[30px] text-[#111827]">Hi {CLIENT_FIRST_NAME},</p>
          <p className="m-0">We are excited to have you on board. Your account has been successfully created.</p>
        </div>
        <p className="m-0">Here are your account details:</p>
        <div className="flex flex-col">
          <AccountLine label="Email">{invite.email}</AccountLine>
          {/* The design prints the password. Emailing a password is unsafe, so this shows a reminder instead. */}
          <AccountLine label="Password">The password you created</AccountLine>
        </div>
        <EmailButton route="dashboard" className="!bg-[#06318a]">
          Login Now
        </EmailButton>
        <p className="m-0">
          Feel free to explore our platform and make the most of your experience. If you have any questions or need assistance, please do
          not hesitate to contact our support team.
        </p>
        <p className="m-0">
          Best Regards,
          <br />
          <span className="font-medium text-[#07389d]">myDMCIHomes Team</span>
        </p>
      </div>
    </EmailFrame>
  );
}

/** "Label: value" line in the manual payment email (Figma 163904:136066 colours). */
function SubmissionLine({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="m-0 text-base leading-6">
      <span className="font-semibold text-[#07389d]">{label}:</span> <span className="font-medium text-[#374151]">{children}</span>
    </p>
  );
}

/** Sent as soon as a manual payment is submitted; Treasury has not confirmed it yet. */
export function ManualPaymentSubmittedEmail({ invite, draft, sentOn }: { invite: Invite; draft: TisDraft; sentOn: string }) {
  const p = draft.manualPayment;
  const amount = p ? `PHP ${p.amount}` : "PHP 28,000.00";
  return (
    <EmailFrame
      year={sentOn.slice(0, 4)}
      footerNote="You are receiving this email because you submitted a manual payment request through the myDMCIHomes platform."
    >
      <div className="flex flex-col gap-4 text-[#4b5563]">
        <p className="m-0 mb-1 text-xl font-medium leading-[30px] text-[#111827]">Hi {CLIENT_FIRST_NAME},</p>
        <p className="m-0">Your manual payment request for the reservation fee has been submitted.</p>
        <p className="m-0">
          Treasury will verify your deposit, usually within 1–2 banking days. We’ll notify you by email and in-app once your payment is
          confirmed.
        </p>
        <p className="m-0">This email acknowledges your submission only; your payment is not yet confirmed.</p>
      </div>
      <p className="m-0 text-[#4b5563]">Manual payment submission details:</p>
      <div className="flex flex-col gap-4">
        <SubmissionLine label="Client Name">John Doe</SubmissionLine>
        <SubmissionLine label="Customer Account">B000208311</SubmissionLine>
        <SubmissionLine label="Property">{invite.project}</SubmissionLine>
        <SubmissionLine label="Unit">{invite.unit}</SubmissionLine>
        <SubmissionLine label="Submitted Amount">{amount}</SubmissionLine>
        <SubmissionLine label="Deposit Date">{p?.datePaid ? longDate(p.datePaid) : "—"}</SubmissionLine>
        <SubmissionLine label="Bank / Payment Channel">{p?.channel ?? "Local Bank"}</SubmissionLine>
        <SubmissionLine label="Bank Reference Number">{p?.referenceNo || "—"}</SubmissionLine>
        <SubmissionLine label="Submission Reference">{p?.submissionRef ?? "—"}</SubmissionLine>
        <SubmissionLine label="Submitted On">{longDate(p?.submittedOn ?? sentOn)}</SubmissionLine>
        <SubmissionLine label="Status">Pending Treasury verification</SubmissionLine>
      </div>
      <p className="m-0 text-[#4b5563]">
        Best Regards,
        <br />
        <span className="font-medium text-[#07389d]">myDMCIHomes Team</span>
      </p>
    </EmailFrame>
  );
}
