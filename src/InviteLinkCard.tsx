import { useState } from "react";
import Button from "./Button";
import QrCode from "./QrCode";
import { inviteLink, type Invite } from "./invitesData";

/**
 * The client's application link with its QR code, like MyDMCI admin's "Link
 * Created" card (mydmci/src/admin/CreateLinkPage.tsx). Shown on Invite
 * Details and in the popup after Generate and Send, so the seller can always
 * see whether the link is still live:
 * - Active: QR, link, Copy Link and when it expires. Nothing to resend.
 * - Expired: QR greyed out, "Regenerate and Resend" makes a fresh link.
 * - TIS submitted, unit taken or cancelled: the link is closed, no resend.
 */

type LinkState = "active" | "expired" | "closed";

/**
 * MyDMCI's mail page: the client's inbox with the application link email, whose
 * button starts the TIS form. MyDMCI runs on its own dev server (port 5174) and
 * is served under /mydmci/ when built, so it opens in a new tab.
 */
const MAIL_PAGE_URL = import.meta.env.DEV ? `${window.location.protocol}//${window.location.hostname}:5174/mydmci/mail` : "/mydmci/mail";

const stateOf = (invite: Invite): LinkState =>
  invite.status === "Active" ? "active" : invite.status === "Expired" ? "expired" : "closed";

const BADGE: Record<LinkState, { label: string; className: string; dot: string }> = {
  active: { label: "Active", className: "border-emerald-200 bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  expired: { label: "Expired", className: "border-gray-200 bg-gray-50 text-gray-700", dot: "bg-gray-400" },
  closed: { label: "Closed", className: "border-gray-200 bg-gray-50 text-gray-700", dot: "bg-gray-400" },
};

const CLOSED_NOTE: Partial<Record<Invite["status"], string>> = {
  "TIS Submitted": "The client used this link and submitted the TIS, so it is closed.",
  "Unit Taken": "Another client submitted a TIS for this unit first, so this link shows \"unit no longer available\".",
  Cancelled: "This invite was cancelled, so the link no longer opens.",
};

export default function InviteLinkCard({
  invite,
  onRegenerate,
  bare = false,
}: {
  invite: Invite;
  /** Expired links only: make a new link and send it again. */
  onRegenerate?: () => void;
  /** Inside the sent popup: no card border or title row. */
  bare?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const state = stateOf(invite);
  const link = inviteLink(invite);
  const badge = BADGE[state];

  function copy() {
    navigator.clipboard?.writeText(`https://${link}`).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      },
      () => undefined,
    );
  }

  const body = (
    <div className="flex flex-col items-center gap-4">
      <div className={`relative rounded-md border border-gray-200 bg-white p-3 ${state === "active" ? "" : "opacity-40 grayscale"}`}>
        <QrCode value={`https://${link}`} size={132} />
      </div>
      <div className="flex w-full flex-col gap-1.5">
        <span className="text-sm font-medium text-gray-700">Link</span>
        <input
          readOnly
          value={link}
          aria-label="Client link"
          onFocus={(e) => e.currentTarget.select()}
          className={`w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 ${state === "active" ? "" : "text-gray-400 line-through"}`}
        />
        <span className="text-xs text-gray-600">Sent by email to {invite.email}</span>
      </div>

      {state === "active" && (
        <>
          <div className="flex w-full gap-3">
            <Button variant="secondary" size="sm" className="flex-1" onClick={copy}>
              {copied ? "Copied" : "Copy Link"}
            </Button>
            {/* Opens the client's inbox, where "Start" on the email begins the TIS form. */}
            <a
              href={MAIL_PAGE_URL}
              target="_blank"
              rel="noreferrer"
              className="btn-base btn-sm btn-secondary-color flex-1 no-underline"
            >
              View Email
            </a>
          </div>
          <p className="m-0 w-full rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
            Expires {invite.expires}. No need to resend while the link is active.
          </p>
        </>
      )}
      {state === "expired" && (
        <>
          {/* The seller reviews and edits the details first (Edit Invite), then resends. */}
          <Button variant="primary" size="sm" className="w-full" disabled={!invite.edited} onClick={onRegenerate}>
            Regenerate and Resend
          </Button>
          <p className="m-0 w-full rounded-lg bg-warning-50 px-3 py-2 text-xs text-warning-700">
            {invite.edited
              ? "Details updated. Regenerate to send the client a new link and QR code."
              : `Expired ${invite.expires}. Edit the invite first, then regenerate to send the client a new link and QR code.`}
          </p>
        </>
      )}
      {state === "closed" && (
        <p className="m-0 w-full rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">{CLOSED_NOTE[invite.status]}</p>
      )}
    </div>
  );

  if (bare) return body;
  return (
    <section className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <h2 className="text-base font-semibold text-gray-900">Client Link</h2>
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${badge.className}`}>
          <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
          {badge.label}
        </span>
      </div>
      <div className="px-4 py-4">{body}</div>
    </section>
  );
}
