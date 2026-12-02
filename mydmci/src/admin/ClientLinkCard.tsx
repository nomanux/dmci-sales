import { useState } from "react";
import Button from "@/Button";
import Input from "@/Input";
import QrCode from "../QrCode";
import { hrefFor } from "../router";
import { inviteUrl } from "../invite";
import type { RtoApplicationDetails } from "./rtoData";

/**
 * The client's application link with its QR code, on the admin TIS details
 * page. Same card as the seller portal's Invite Details (src/InviteLinkCard.tsx),
 * so the link and QR are not only shown once, right after Create Link.
 * - Active: the client has not submitted the TIS yet. Copy Link, View Email.
 * - Expired: QR greyed out, "Regenerate and Resend" makes a fresh link.
 * - Closed: the client used the link and submitted the TIS.
 */

/** Links stay open this many days after sending (as in Create Link). */
const LINK_DAYS = 30;

type LinkState = "active" | "expired" | "closed";

/** Sample: these applications' links ran out before the client submitted. */
const EXPIRED_SAMPLES = new Set(["TIS-0007"]);

const BADGE: Record<LinkState, { label: string; className: string; dot: string }> = {
  active: { label: "Active", className: "border-[#abefc6] bg-[#ecfdf3] text-[#067647]", dot: "bg-[#17b26a]" },
  expired: { label: "Expired", className: "border-[#e9eaeb] bg-[#fafafa] text-[#414651]", dot: "bg-[#717680]" },
  closed: { label: "Closed", className: "border-[#e9eaeb] bg-[#fafafa] text-[#414651]", dot: "bg-[#717680]" },
};

const fmt = (d: Date) =>
  `${d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} · ${d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  })}`;

function initialLink(app: RtoApplicationDetails): { state: LinkState; sent: Date } {
  // Sample dates: the link went out a few days ago, one per application.
  const n = Number(app.tisNo.replace(/\D/g, "")) || 1;
  const sent = new Date();
  sent.setHours(9 + (n % 8), (n * 7) % 60, 0, 0);
  if (EXPIRED_SAMPLES.has(app.tisNo)) {
    sent.setDate(sent.getDate() - LINK_DAYS - 2);
    return { state: "expired", sent };
  }
  sent.setDate(sent.getDate() - (n % 5) - 1);
  // Still at the TIS step: the client has not submitted yet, so the link is live.
  return { state: app.stage === "TIS" ? "active" : "closed", sent };
}

export default function ClientLinkCard({ app }: { app: RtoApplicationDetails }) {
  const [link, setLink] = useState(() => initialLink(app));
  const [copied, setCopied] = useState(false);
  const [resent, setResent] = useState(false);

  const code = `INV-2026-${app.tisNo.replace(/\D/g, "").padStart(5, "0")}`;
  const linkText = inviteUrl(code);
  const url = `https://${linkText}`;
  const expires = new Date(link.sent);
  expires.setDate(expires.getDate() + LINK_DAYS);
  const badge = BADGE[link.state];

  function copy() {
    navigator.clipboard?.writeText(url).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      },
      () => undefined,
    );
  }

  function regenerate() {
    setLink({ state: "active", sent: new Date() });
    setResent(true);
  }

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col overflow-hidden rounded-xl border border-solid border-[#e9eaeb] bg-white">
        <div className="flex items-center justify-between border-0 border-b border-solid border-[#e9eaeb] px-4 py-3">
          <h2 className="m-0 text-base font-semibold leading-6 text-[#181d27]">Client Link</h2>
          <span className={`inline-flex items-center gap-1.5 rounded-full border border-solid px-2 py-0.5 text-xs font-medium leading-[18px] ${badge.className}`}>
            <span aria-hidden className={`size-1.5 rounded-full ${badge.dot}`} />
            {badge.label}
          </span>
        </div>

        <div className="flex flex-col items-center gap-4 p-4">
          <div className={`rounded-[5px] border-[0.6px] border-solid border-[#e9eaeb] bg-white p-3 ${link.state === "active" ? "" : "opacity-40 grayscale"}`}>
            <QrCode value={url} size={132} />
          </div>

          <div className="flex w-full flex-col gap-1.5">
            <span className="text-sm font-medium leading-5 text-[#414651]">Link</span>
            <Input
              size="md"
              className={`!bg-white ${link.state === "active" ? "" : "[&_input]:text-[#a4a7ae] [&_input]:line-through"}`}
              readOnly
              value={linkText}
              aria-label="Client link"
              onFocus={(e) => e.currentTarget.select()}
            />
            <span className="text-xs leading-[18px] text-[#535862]">Sent by email to {app.email}</span>
          </div>

          {link.state === "active" && (
            <>
              <div className="flex w-full gap-3">
                <Button variant="secondary" size="sm" className="h-9 flex-1" onClick={copy}>
                  {copied ? "Copied" : "Copy Link"}
                </Button>
                {/* The client's inbox, where the email's button starts the TIS form. */}
                <a
                  href={hrefFor("mail")}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-9 flex-1 items-center justify-center rounded-lg border border-solid border-[#1448b3] bg-white text-sm font-semibold text-[#1448b3] no-underline hover:bg-[#eef4ff]"
                >
                  View Email
                </a>
              </div>
              <p className="m-0 w-full rounded-lg bg-[#fafafa] px-3 py-2 text-xs leading-5 text-[#535862]">
                {resent ? "New link sent. " : ""}Expires {fmt(expires)}. No need to resend while the link is active.
              </p>
            </>
          )}

          {link.state === "expired" && (
            <>
              <Button variant="primary" size="sm" className="h-9 w-full" onClick={regenerate}>
                Regenerate and Resend
              </Button>
              <p className="m-0 w-full rounded-lg bg-[#fffaeb] px-3 py-2 text-xs leading-5 text-[#b54708]">
                Expired {fmt(expires)}. Regenerate to send the client a new link and QR code.
              </p>
            </>
          )}

          {link.state === "closed" && (
            <p className="m-0 w-full rounded-lg bg-[#fafafa] px-3 py-2 text-xs leading-5 text-[#535862]">
              The client used this link and submitted the TIS, so it is closed.
            </p>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-solid border-[#b2ccff] bg-[#eef4ff] px-4 py-3">
        <h2 className="m-0 mb-1 text-sm font-semibold leading-5 text-[#10398e]">Link rules</h2>
        <p className="m-0 text-sm leading-5 text-[#1448b3]">
          Expires {LINK_DAYS} days after sending. The link closes once the client submits the TIS. If another client submits a TIS
          for this unit first, this link shows "unit no longer available".
        </p>
      </section>
    </div>
  );
}
