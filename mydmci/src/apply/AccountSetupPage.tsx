import { useId, useState } from "react";
import { navigate } from "../router";
import { loadInvite } from "../invite";
import ApplyLayout from "./ApplyLayout";
import { sendMail, todayIso } from "./tisData";
import lockIcon from "../assets/icons/square-lock-01.svg";
import eyeIcon from "../assets/icons/eye.svg";

/**
 * /mydmci/account/:code/setup: create the myDMCIHomes password.
 * Figma: DMCI-SID-Portal, "Set up your myDMCIHomes account" 163823:92456.
 *
 * UI only, no validation: Create My Account sends the onboarding email
 * (Figma 163904:136911) and opens it in the mail preview; its Login Now
 * button opens the client portal dashboard.
 */

const input =
  "h-10 w-full rounded-lg border border-solid border-[#d1d5db] bg-white px-3 font-sans text-base leading-6 text-[#181d27] shadow-[0_1px_2px_rgba(10,13,18,0.05)] outline-none placeholder:text-[#6b7280] focus:border-[#2b68e5] focus:ring-4 focus:ring-[#1448b3]/10";

function PasswordField({ label, placeholder, withLock = false }: { label: string; placeholder: string; withLock?: boolean }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="flex gap-0.5 text-sm font-medium leading-5 text-[#374151]">
        {label}
        <span aria-hidden className="text-[#06318a]">
          *
        </span>
      </label>
      <div className="relative">
        {withLock && (
          <img src={lockIcon} alt="" width={16} height={16} className="pointer-events-none absolute left-3 top-3 block size-4" />
        )}
        <input id={id} type={shown ? "text" : "password"} placeholder={placeholder} className={`${input} pr-10 ${withLock ? "pl-9" : ""}`} />
        <button
          type="button"
          aria-label={shown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={shown}
          onClick={() => setShown((s) => !s)}
          className="absolute right-2 top-2 flex size-6 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 opacity-60 hover:opacity-100"
        >
          <img src={eyeIcon} alt="" width={20} height={20} className="block size-5" />
        </button>
      </div>
    </div>
  );
}

export default function AccountSetupPage({ code }: { code: string }) {
  const invite = loadInvite(code);
  const mobileId = useId();
  const emailId = useId();

  function create() {
    sendMail({ kind: "account-created", code, sentOn: todayIso() });
    navigate("mail");
  }

  return (
    <ApplyLayout>
      <div className="flex justify-center py-10">
        <section className="flex w-full max-w-[560px] flex-col gap-6 rounded-xl border border-solid border-[#e9eaeb] bg-white p-6 sm:p-10">
          <div className="flex flex-col gap-1 text-center">
            <h1 className="m-0 text-2xl font-semibold leading-8 text-[#181d27]">Set up your myDMCIHomes account</h1>
            <p className="m-0 text-sm leading-5 text-[#535862]">
              Create a secure password to finish setting up your myDMCIHomes account and sign in securely.
            </p>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-solid border-[#e9eaeb] p-4">
            <h2 className="m-0 text-base font-semibold leading-6 text-[#181d27]">1. Verify It’s You</h2>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={mobileId} className="text-sm font-medium leading-5 text-[#374151]">
                Mobile Number (Same as your application)
              </label>
              <input id={mobileId} type="tel" inputMode="tel" defaultValue="0917 000 0000" className={input} />
              <p className="m-0 text-sm leading-5 text-[#535862]">5 attempts allowed. After that, contact DMCI to get a new link.</p>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-solid border-[#e9eaeb] p-4">
            <h2 className="m-0 text-base font-semibold leading-6 text-[#181d27]">2. Set Your Password</h2>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={emailId} className="text-sm font-medium leading-5 text-[#374151]">
                Account Email
              </label>
              {/* Prefilled from the invite email the client opened; read only. */}
              <div className="relative">
                <img src={lockIcon} alt="" width={16} height={16} className="pointer-events-none absolute left-3 top-3 block size-4 opacity-60" />
                <input
                  id={emailId}
                  type="email"
                  readOnly
                  aria-readonly="true"
                  value={invite.email}
                  className={`${input} cursor-default !bg-[#f5f5f6] pl-9 font-medium !text-[#181d27] focus:!border-[#d1d5db] focus:!ring-0`}
                />
              </div>
              <p className="m-0 text-sm leading-5 text-[#535862]">This is the email your application link was sent to. You sign in with it.</p>
            </div>
            <PasswordField label="Password" placeholder="Enter your password" withLock />
            <PasswordField label="Confirm password" placeholder="Re-enter your password" />
          </div>

          <button
            type="button"
            onClick={create}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-lg border-0 bg-[#10398e] px-4 text-sm font-semibold leading-5 text-white shadow-[0_1px_2px_rgba(10,13,18,0.05),inset_0_0_0_1px_rgba(10,13,18,0.18),inset_0_-2px_0_rgba(10,13,18,0.05)] hover:bg-[#0a255c]"
          >
            Create My Account
          </button>
        </section>
      </div>
    </ApplyLayout>
  );
}
