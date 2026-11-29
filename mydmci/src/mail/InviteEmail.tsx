import type { ReactNode } from "react";
import QrCode from "../QrCode";
import { hrefFor, navigate } from "../router";
import { INVITE_TYPE_LABEL, inviteUrl, isExpired, longDate, programName, type Invite } from "../invite";
import logoSymbol from "../assets/logo-symbol.svg";
import logoText from "../assets/logo-text.svg";
import dotSuccess from "../assets/icons/dot-success.svg";
import dotError from "../assets/icons/dot-error.svg";
import divider from "../assets/icons/email-divider.svg";

/**
 * The application link email a client receives after "Generate and Send".
 * Figma: DMCI-SID-Portal, "QR/Link Email Template - Residential Regular
 * Leasing - Active" 163640:67118 (and the Expired variant 163642:67146).
 */

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="m-0 text-base leading-6">
      <span className="font-semibold text-[#1448b3]">{label}:</span> <span className="text-[#535862]">{children}</span>
    </p>
  );
}

export default function InviteEmail({ invite }: { invite: Invite }) {
  const expired = isExpired(invite);
  const program = programName(invite.type);
  const noun = invite.type === "rto" ? "application" : "leasing";
  const url = inviteUrl(invite.code);
  const route = `apply/${invite.code}`;
  const open = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(route);
  };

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
          <p className="m-0 mb-5 text-xl font-medium leading-[30px] text-[#181d27]">Hello,</p>
          <p className="m-0">
            Your seller has generated a secure <strong className="font-semibold">QR code / link</strong> for your{" "}
            <strong className="font-semibold">{program}</strong> application. Scan the QR code or use the button below to open it.
          </p>
        </div>

        <div className="flex flex-col gap-2 rounded-[10px] border border-solid border-[#e9eaeb] bg-[#fafafa] p-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#1448b3]">Link Status:</span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border border-solid py-0.5 pl-2 pr-2.5 text-sm font-medium leading-5 ${
                expired ? "border-[#fecdca] bg-[#fef3f2] text-[#b42318]" : "border-[#abefc6] bg-[#ecfdf3] text-[#067647]"
              }`}
            >
              <img src={expired ? dotError : dotSuccess} alt="" width={8} height={8} className="block size-2" />
              {expired ? "Expired" : "Active"}
            </span>
          </div>
          <p className="m-0 font-semibold text-[#1448b3]">
            {expired ? "Expired on" : "Expires on"}: <span className="font-medium text-[#414651]">{longDate(invite.expires)}</span>
          </p>
        </div>

        <p className="m-0">
          Please review your lease details below. These were entered by your seller and cannot be edited from the link:
        </p>

        <div className="flex flex-col">
          <Detail label="Application Type">
            <span className="font-medium text-[#414651]">{INVITE_TYPE_LABEL[invite.type]}</span>
          </Detail>
          <Detail label="Project">{invite.project}</Detail>
          <Detail label="Unit">{invite.unit}</Detail>
          <Detail label="Lease Term">{invite.leaseTerm}</Detail>
          <Detail label="Lease Rate">PHP {invite.leaseRate.toLocaleString("en-US")}</Detail>
          {invite.parking && <Detail label="Parking Slot No.">{invite.parking}</Detail>}
          <Detail label="Unit Dress Up">{invite.dressUp}</Detail>
        </div>

        {expired ? (
          <div className="rounded-[10px] border border-solid border-[#fecdca] bg-[#fef3f2] p-4 text-sm leading-5 text-[#414651]">
            <strong className="font-semibold text-[#b42318]">This link has expired.</strong> Please contact your seller to send you a
            new link.
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center gap-4 rounded-xl border border-solid border-[#e9eaeb] bg-[#fafafa] p-6">
              <p className="m-0 text-sm font-semibold leading-5 text-[#181d27]">Scan to open your {noun} link</p>
              <div className="rounded-lg border border-solid border-[#e9eaeb] bg-white p-3">
                <QrCode value={`https://${url}`} size={200} />
              </div>
              <p className="m-0 text-center text-sm leading-5">
                Open your phone camera and point it at the code.
                <br />
                Can’t scan? Use the button or link below.
              </p>
            </div>

            <p className="m-0">
              Scan the QR code above or click the button below to open your <strong className="font-semibold">{program}</strong>{" "}
              application link.
            </p>

            <a
              href={hrefFor(route)}
              onClick={open}
              className="inline-flex h-9 w-fit items-center justify-center rounded-lg bg-[#10398e] px-3.5 text-sm font-semibold leading-5 text-white no-underline shadow-[0_1px_2px_rgba(10,13,18,0.05),inset_0_0_0_1px_rgba(10,13,18,0.18),inset_0_-2px_0_rgba(10,13,18,0.05)] hover:bg-[#0a255c]"
            >
              {invite.type === "rto" ? "Open Application Link" : "Open Leasing Link"}
            </a>

            <p className="m-0">
              Or copy and paste this link into your browser:
              <br />
              <a href={hrefFor(route)} onClick={open} className="break-all font-medium text-[#1448b3] no-underline hover:underline">
                {url}
              </a>
            </p>

            <div className="rounded-[10px] border border-solid border-[#fedf89] bg-[#fffaeb] p-4 text-sm leading-5 text-[#414651]">
              <strong className="font-semibold text-[#93370d]">Important:</strong> This link is personal to you and valid until{" "}
              <strong className="font-semibold">{longDate(invite.expires)}</strong>. Once it expires, please contact your seller to send
              you a new link. Do not share this QR code or link with anyone.
            </div>
          </>
        )}

        <p className="m-0">
          If you have any questions or require further assistance regarding your {noun} link, please feel free to reach out to our
          support team at{" "}
          <a href="mailto:customercare@dmcihomes.com" className="font-medium text-[#1448b3] no-underline">
            customercare@dmcihomes.com
          </a>{" "}
          or call{" "}
          <a href="tel:+63285557700" className="font-medium text-[#1448b3] no-underline">
            8555 7700
          </a>
          .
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
          You are receiving this mail because a seller generated a {noun} link on your behalf through the myDMCIHomes platform. This
          also shows that you agree to our Terms of use and Privacy Policies.
        </p>
        <p className="m-0">© {invite.sentOn.slice(0, 4)} myDMCIHomes. All rights reserved.</p>
      </footer>
    </article>
  );
}
