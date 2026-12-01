import { useState } from "react";
import InviteEmail from "./InviteEmail";
import TisSubmittedEmail from "./TisSubmittedEmail";
import { AccountCreatedEmail, AccountSetupEmail, ManualPaymentSubmittedEmail } from "./AccountEmails";
import { loadInvite, programName, type Invite } from "../invite";
import { loadDraft, loadMailbox, type MailMessage } from "../apply/tisData";

/**
 * /mydmci/mail: the application link email shown the way a client would see
 * it in a webmail inbox. A neutral, unbranded mail client frame around the
 * real email; the email's button starts the client flow at /mydmci/apply/:code.
 */

const FOLDERS: { label: string; count?: number }[] = [
  { label: "Inbox" },
  { label: "Starred" },
  { label: "Sent" },
  { label: "Drafts" },
  { label: "Archive" },
];

/** Older sample messages so the inbox doesn't look empty. */
const OLDER = [
  { from: "Account notices", subject: "Your monthly statement is ready", preview: "View your statement for October…", time: "Oct 2" },
  { from: "Newsletter", subject: "5 tips for moving into a new home", preview: "Planning a move? Here's a short checklist…", time: "Sep 28" },
];

function shortDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function longStamp(iso: string) {
  return `${new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  })}, 9:41 AM`;
}

const COPY: Record<MailMessage["kind"], { subject: string; preview: string }> = {
  invite: { subject: "", preview: "Your seller has generated a secure QR code / link…" },
  "tis-submitted": {
    subject: "Welcome to DMCI Homes: your registration details",
    preview: "Feels real good to see you here! You are now officially a part of…",
  },
  "account-setup": {
    subject: "Set up your myDMCIHomes account",
    preview: "Next step: set up your myDMCIHomes account and create your password…",
  },
  "manual-payment-submitted": {
    subject: "Manual payment submitted: pending Treasury verification",
    preview: "Your manual payment request for the reservation fee has been submitted…",
  },
  "account-created": {
    subject: "Your myDMCIHomes account is ready",
    preview: "We are excited to have you on board. Your account has been successfully created…",
  },
};

interface Shown {
  message: MailMessage;
  invite: Invite;
  subject: string;
  preview: string;
}

/** Mailbox messages newest first; the latest invite is always there (the sample one if nothing was generated). */
function messages(): Shown[] {
  const box = loadMailbox();
  const latest = loadInvite();
  if (!box.some((m) => m.kind === "invite" && m.code === latest.code)) {
    box.unshift({ id: `invite-${latest.code}`, kind: "invite", code: latest.code, sentOn: latest.sentOn });
  }
  return box
    .map((message) => {
      const invite = loadInvite(message.code);
      const copy = COPY[message.kind];
      return {
        message,
        invite,
        subject: message.kind === "invite" ? `Your ${programName(invite.type)} application link` : copy.subject,
        preview: copy.preview,
      };
    })
    .reverse();
}

export default function MailPage() {
  const all = messages();
  const [selectedId, setSelectedId] = useState(all[0].message.id);
  const shown = all.find((m) => m.message.id === selectedId) ?? all[0];
  const { invite, subject } = shown;
  const [listOpen, setListOpen] = useState(false);

  return (
    <div className="flex h-screen flex-col bg-[#f2f4f7] font-sans text-[#181d27]">
      {/* Mail client top bar */}
      <header className="flex h-14 shrink-0 items-center gap-4 border-0 border-b border-solid border-[#e4e7ec] bg-white px-4">
        <button
          type="button"
          aria-label={listOpen ? "Hide message list" : "Show message list"}
          onClick={() => setListOpen((o) => !o)}
          className="flex size-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-[#475467] hover:bg-[#f2f4f7] lg:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
            <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </button>
        <span className="flex items-center gap-2 text-lg font-semibold">
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
            <rect x="1" y="4" width="24" height="18" rx="3" fill="#475467" />
            <path d="M3 7l10 7 10-7" stroke="white" strokeWidth="2" fill="none" strokeLinejoin="round" />
          </svg>
          Mail
        </span>
        <div className="ml-4 hidden h-10 max-w-xl flex-1 items-center rounded-full bg-[#f2f4f7] px-4 text-sm text-[#667085] md:flex">
          Search mail
        </div>
        <span className="ml-auto flex size-8 items-center justify-center rounded-full bg-[#e0eaff] text-sm font-semibold text-[#3538cd]">
          {invite.email.charAt(0).toUpperCase()}
        </span>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Folders */}
        <nav aria-label="Folders" className="hidden w-52 shrink-0 flex-col gap-0.5 p-3 xl:flex">
          {FOLDERS.map((f, i) => (
            <span
              key={f.label}
              className={`flex items-center justify-between rounded-full px-4 py-2 text-sm ${
                i === 0 ? "bg-[#dbe4ff] font-semibold text-[#1d2939]" : "text-[#344054]"
              }`}
            >
              {f.label}
              {i === 0 ? <span className="text-xs font-semibold">{all.length}</span> : f.count && <span className="text-xs font-semibold">{f.count}</span>}
            </span>
          ))}
        </nav>

        {/* Message list */}
        <section
          aria-label="Inbox"
          className={`${listOpen ? "flex" : "hidden"} w-full shrink-0 flex-col overflow-y-auto border-0 border-r border-solid border-[#e4e7ec] bg-white lg:flex lg:w-80`}
        >
          {all.map((m) => {
            const active = m.message.id === shown.message.id;
            return (
              <button
                key={m.message.id}
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => {
                  setSelectedId(m.message.id);
                  setListOpen(false);
                }}
                className={`flex w-full cursor-pointer flex-col gap-0.5 border-0 border-b border-l-4 border-solid border-b-[#f2f4f7] px-4 py-3 text-left font-sans ${
                  active ? "border-l-[#1448b3] bg-[#eef4ff]" : "border-l-transparent bg-white hover:bg-[#f9fafb]"
                }`}
              >
                <span className="flex items-center justify-between gap-2 text-sm font-semibold text-[#181d27]">
                  myDMCIHomes <span className="text-xs font-semibold text-[#1448b3]">{shortDate(m.message.sentOn)}</span>
                </span>
                <span className="truncate text-sm font-semibold text-[#181d27]">{m.subject}</span>
                <span className="truncate text-sm text-[#667085]">{m.preview}</span>
              </button>
            );
          })}
          {OLDER.map((m) => (
            <div key={m.subject} className="flex flex-col gap-0.5 border-0 border-t border-solid border-[#f2f4f7] px-4 py-3 pl-5">
              <span className="flex items-center justify-between gap-2 text-sm text-[#344054]">
                {m.from} <span className="text-xs text-[#667085]">{m.time}</span>
              </span>
              <span className="truncate text-sm text-[#344054]">{m.subject}</span>
              <span className="truncate text-sm text-[#98a2b3]">{m.preview}</span>
            </div>
          ))}
        </section>

        {/* Reading pane */}
        <main className={`${listOpen ? "hidden lg:block" : "block"} min-w-0 flex-1 overflow-y-auto bg-white lg:m-3 lg:rounded-2xl`}>
          <div className="mx-auto max-w-[760px] px-4 py-6 sm:px-6">
            <h1 className="m-0 text-[22px] font-normal leading-8 text-[#101828]">{subject}</h1>
            <div className="mt-5 flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#10398e] text-sm font-semibold text-white">
                M
              </span>
              <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4">
                <div className="min-w-0 text-sm">
                  <span className="font-semibold">myDMCIHomes</span>{" "}
                  <span className="text-[#667085]">&lt;no-reply@mydmcihomes.com&gt;</span>
                  <div className="truncate text-[#667085]">to {invite.email}</div>
                </div>
                <span className="text-xs text-[#667085]">{longStamp(shown.message.sentOn)}</span>
              </div>
            </div>
            <div className="mt-6 overflow-hidden rounded-lg border border-solid border-[#eaecf0]">
              {shown.message.kind === "invite" ? (
                <InviteEmail invite={invite} />
              ) : shown.message.kind === "tis-submitted" ? (
                <TisSubmittedEmail invite={invite} draft={loadDraft(invite.code)} />
              ) : shown.message.kind === "account-setup" ? (
                <AccountSetupEmail invite={invite} draft={loadDraft(invite.code)} sentOn={shown.message.sentOn} />
              ) : shown.message.kind === "manual-payment-submitted" ? (
                <ManualPaymentSubmittedEmail invite={invite} draft={loadDraft(invite.code)} sentOn={shown.message.sentOn} />
              ) : (
                <AccountCreatedEmail invite={invite} sentOn={shown.message.sentOn} />
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
