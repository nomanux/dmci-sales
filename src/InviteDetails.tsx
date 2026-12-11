import { useState } from "react";
import Layout from "./Layout";
import Button from "./Button";
import { ChevronLeftIcon } from "./icons";
import { useNavigation } from "./NavigationContext";
import InviteSidebar from "./InviteSidebar";
import InviteLinkCard from "./InviteLinkCard";
import StageTimeline, { type TimelineStep } from "./StageTimeline";
import { INVITES, INVITE_STATUS_STYLES, TYPE_PARTS, inviteLink, saveInvite, timeLeft, type Invite } from "./invitesData";

/**
 * InviteDetails — one invite from RTO & Leasing › Client Invites: what has
 * happened to the link, how long until it expires, and what was offered.
 * Figma: DMCI-SID-Portal "Invitation Details" 163761:122405 (awaiting TIS) and
 * "Invitation Details_TIS Submitted" 163789:118287 (Edit Invite disabled).
 */

/** Header badge per status; an active link is waiting for the client's TIS. */
const HEADER_BADGE: Record<Invite["status"], string> = {
  Active: "Link sent · Awaiting TIS",
  "TIS Submitted": "TIS submitted",
  Expired: "Link expired",
  "Unit Taken": "Unit no longer available",
  Cancelled: "Invite cancelled",
};

/** The expiry card's label and big value per status (only an active link is counting down). */
const EXPIRY: Record<Invite["status"], [string, string]> = {
  // The Active countdown is worked out from the invite's expiry (timeLeft).
  Active: ["Link expires in", ""],
  "TIS Submitted": ["Link closed", "TIS received"],
  Expired: ["Link expired", "Resend needed"],
  "Unit Taken": ["Link closed", "Unit taken"],
  Cancelled: ["Link closed", "Cancelled"],
};

function linkSteps(invite: Invite, onViewTis: () => void): TimelineStep[] {
  const tisStep: TimelineStep =
    invite.status === "TIS Submitted"
      ? {
          title: "TIS Submission",
          state: "done",
          note: (
            <>
              TIS submitted by client
              {invite.tisNo && (
                <>
                  {" · "}
                  <button type="button" onClick={onViewTis} className="cursor-pointer font-medium text-primary-600 hover:underline">
                    View {invite.tisNo}
                  </button>
                </>
              )}
            </>
          ),
        }
      : invite.status === "Active"
        ? { title: "TIS Submission", state: "current", note: "Waiting for the client to submit" }
        : { title: "TIS Submission", state: "stopped", note: HEADER_BADGE[invite.status] };
  return [
    { title: "Invite Created", state: "done", note: "Nov 05, 2026 · 11:29 AM · Olivia Rhye" },
    { title: "Link sent to client", state: "done", note: `Nov 05, 2026 · 11:33 AM · ${invite.email}` },
    tisStep,
  ];
}

export default function InviteDetails() {
  const { route, navigate } = useNavigation();
  const invite = INVITES.find((i) => i.id === route.itemId) ?? INVITES[0];
  const [copied, setCopied] = useState(false);
  // Bumped after Regenerate, which updates the invite in place.
  const [, setVersion] = useState(0);
  const regenerate = () => {
    saveInvite({ ...invite });
    setVersion((v) => v + 1);
  };
  const backToList = () => navigate({ screen: "client-invites" });
  // Editable until the client submits the TIS: a live link, or an expired one
  // (Save and Resend on the edit page regenerates the link with the new details).
  const editable = invite.status === "Active" || invite.status === "Expired";
  const [typeName, typeOwner] = TYPE_PARTS[invite.type];

  const details: [string, string][] = [
    // Same order as the Create Client Invite form.
    ["Project", invite.project],
    ["Building", invite.building || "—"],
    ["Floor", invite.floor || "—"],
    ["Unit", invite.unit],
    ["Parking Slot", invite.parking],
    ["Unit Dress-up", invite.dressUp],
    ["Lease Term", invite.leaseTerm],
    ["Lease Rate", invite.leaseRate],
    ["Client Email", invite.email],
  ];

  function copyLink() {
    navigator.clipboard?.writeText(`https://${inviteLink(invite)}`).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      },
      () => undefined,
    );
  }

  return (
    <Layout
      active="rto-leasing"
      activeSubItem="Client Invites"
      breadcrumb={[
        { label: "Dashboard", onClick: () => navigate({ screen: "dashboard" }) },
        { label: "RTO & Leasing" },
        { label: "Client Invites", onClick: backToList },
        { label: "Invite Details" },
      ]}
      orgBadge
    >
      <div className="flex h-full w-full flex-col">
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto px-3 md:px-5 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                aria-label="Back to Client Invites"
                onClick={backToList}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              >
                <ChevronLeftIcon className="h-4 w-4" />
              </button>
              <h1 className="text-lg font-semibold text-gray-900">Invite Details</h1>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${INVITE_STATUS_STYLES[invite.status]}`}>
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
                {HEADER_BADGE[invite.status]}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              Invite ID <span className="font-semibold text-gray-900">{invite.id}</span>
            </p>
          </div>

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="flex flex-col gap-5">
              <section className="card overflow-hidden">
                <div className="flex items-center justify-between border-b border-gray-200 px-3 md:px-5 py-3">
                  <h2 className="text-base font-semibold text-gray-900">Link Activity</h2>
                  {/* Only a live link is worth copying. */}
                  {invite.status === "Active" && (
                    <button type="button" onClick={copyLink} className="cursor-pointer text-sm font-medium text-primary-600 hover:underline">
                      {copied ? "Copied" : "Copy link"}
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-5 px-3 md:px-5 py-4 md:flex-row md:items-start md:justify-between">
                  <StageTimeline steps={linkSteps(invite, () => invite.tisNo && navigate({ screen: "tis-details", itemId: invite.tisNo }))} />
                  <div className="w-full shrink-0 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 md:w-[230px]">
                    <p className="text-sm text-gray-700">{EXPIRY[invite.status][0]}</p>
                    <p className="my-1 text-2xl font-bold text-primary-700">{invite.status === "Active" ? timeLeft(invite.expires) : EXPIRY[invite.status][1]}</p>
                    <div className="h-1.5 overflow-hidden rounded-full bg-gray-200">
                      <div className="h-full rounded-full bg-primary-600" style={{ width: invite.status === "Active" ? "3%" : "100%" }} />
                    </div>
                    <p className="mt-2 text-xs text-gray-600">{invite.expires}</p>
                  </div>
                </div>
              </section>

              <section className="card overflow-hidden">
                <h2 className="border-b border-gray-200 px-3 md:px-5 py-3 text-base font-semibold text-gray-900">Invitation Details</h2>
                <dl className="m-0 grid grid-cols-1 gap-x-5 gap-y-4 px-3 md:px-5 py-4 sm:grid-cols-2 md:grid-cols-4">
                  <div className="flex flex-col gap-1">
                    <dt className="text-sm text-gray-600">Application Type</dt>
                    <dd className="m-0">
                      <span className="inline-flex flex-wrap items-center gap-x-1 rounded-md border border-[#98b9ff] bg-[#eef4ff] px-2 py-0.5">
                        <span className="whitespace-nowrap text-sm font-semibold text-primary-700">{typeName}</span>
                        <span className="whitespace-nowrap text-xs text-gray-600">· {typeOwner}</span>
                      </span>
                    </dd>
                  </div>
                  {details.map(([k, v]) => (
                    <div key={k} className="flex min-w-0 flex-col gap-1">
                      <dt className="text-sm text-gray-600">{k}</dt>
                      <dd className="m-0 break-words text-base text-gray-900">{v}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>

            {/* The link and its QR code first, so the seller sees at a glance whether to resend. */}
            <div className="flex flex-col gap-5">
              <InviteLinkCard invite={invite} onRegenerate={regenerate} />
              <InviteSidebar showRates={false} />
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-200 bg-white px-3 md:px-5 py-3">
          <Button variant="secondary" size="md" className="min-w-[160px]" onClick={backToList}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            className="min-w-[160px]"
            disabled={!editable}
            title={editable ? undefined : "Invites can be edited only while the link is active or expired, before the TIS is submitted."}
            onClick={() => navigate({ screen: "create-invite", itemId: invite.id })}
          >
            Edit Invite
          </Button>
        </div>
      </div>
    </Layout>
  );
}
