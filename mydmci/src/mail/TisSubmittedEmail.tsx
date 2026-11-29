import type { ReactNode } from "react";
import { hrefFor, navigate } from "../router";
import { longDate, type Invite } from "../invite";
import type { TisDraft } from "../apply/tisData";
import logoSymbol from "../assets/logo-symbol.svg";
import logoText from "../assets/logo-text.svg";
import divider from "../assets/icons/email-divider.svg";

/**
 * Sent after the client submits the Tenant Information Sheet.
 * Figma: DMCI-SID-Portal, "TIS Form Submission Success Email" 163904:136111.
 *
 * The button opens the Reservation Agreement step (/mydmci/reservation/:code).
 */

/** First name for the greeting; the personal step keeps its own state, so this is the Review sample name. */
const CLIENT_FIRST_NAME = "John";

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="m-0 text-base leading-6">
      <span className="font-semibold text-[#1448b3]">{label}:</span> <span className="text-[#414651]">{children}</span>
    </p>
  );
}

function addDaysIso(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function TisSubmittedEmail({ invite, draft }: { invite: Invite; draft: TisDraft }) {
  const registeredOn = draft.submittedOn ?? invite.sentOn;
  const route = `reservation/${invite.code}`;

  return (
    <article className="mx-auto w-full max-w-[640px] bg-white p-4 font-sans sm:p-8">
      <header className="p-6">
        <span className="flex items-end gap-1.5" aria-label="DMCI Homes">
          <img src={logoSymbol} alt="" width={23.287} height={32} className="block h-8 w-[23.287px]" />
          <img src={logoText} alt="" width={145.088} height={20.037} className="block h-[20.037px] w-[145.088px]" />
        </span>
      </header>

      <div className="flex flex-col gap-6 px-6 py-8 text-base leading-6 text-[#535862]">
        <div>
          <p className="m-0 mb-5 text-xl font-medium leading-[30px] text-[#181d27]">Hi {CLIENT_FIRST_NAME},</p>
          <p className="m-0">
            Feels real good to see you here! You are now officially a part of DMCI Homes' list of clients. Please be guided by your
            registration details below:
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <p className="m-0">Your registration details:</p>
          <Detail label="Client Registration No.">{draft.registrationNo ?? "-"}</Detail>
          <Detail label="Registered by Agent">{invite.seller}</Detail>
          <Detail label="Registered on">{longDate(registeredOn)}</Detail>
          <Detail label="Valid Until">{longDate(addDaysIso(registeredOn, 30))}</Detail>
        </div>

        <div className="flex flex-col gap-3">
          <p className="m-0 text-xl font-medium leading-[30px] text-[#181d27]">Next step: Reservation Agreement Signed</p>
          <p className="m-0">Click the button below to review and sign your Reservation Agreement to proceed with your reservation.</p>
        </div>

        <a
          href={hrefFor(route)}
          onClick={(e) => {
            e.preventDefault();
            navigate(route);
          }}
          className="inline-flex h-9 w-fit items-center justify-center rounded-lg bg-[#10398e] px-3.5 text-sm font-semibold leading-5 text-white no-underline shadow-[0_1px_2px_rgba(10,13,18,0.05),inset_0_0_0_1px_rgba(10,13,18,0.18),inset_0_-2px_0_rgba(10,13,18,0.05)] hover:bg-[#0a255c]"
        >
          Reservation Agreement
        </a>

        <p className="m-0">
          We're excited to have you as part of the DMCI Homes family. If you have any questions or need assistance, please do not hesitate
          to contact our support team.
        </p>

        <p className="m-0">
          Best Regards,
          <br />
          <span className="font-medium text-[#1448b3]">myDMCIHomes Team</span>
        </p>
      </div>

      <footer className="flex flex-col items-center gap-8 px-6 py-8 text-center text-sm leading-5 text-[#535862]">
        <img src={divider} alt="" width={528} height={1} className="block h-px w-full" />
        <p className="m-0">
          You are receiving this mail because you registered to join the myDMCIHomes platform as a user or a creator. This also shows
          that you agree to our Terms of use and Privacy Policies.
        </p>
        <p className="m-0">© {registeredOn.slice(0, 4)} myDMCIHomes. All rights reserved.</p>
      </footer>
    </article>
  );
}
