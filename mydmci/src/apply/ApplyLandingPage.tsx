import { navigate } from "../router";
import { isExpired, loadInvite, longDate, programName } from "../invite";
import { existingProfile, loadDraft, saveDraft } from "./tisData";
import { Logo, primaryBtn, secondaryBtn } from "./ApplyLayout";
import propertyPhoto from "../assets/invite-property.png";

/**
 * /mydmci/apply/:code: where the application link email lands.
 * Figma: DMCI-SID-Portal, "QR/Link Landing" 163644:100459.
 */
export default function ApplyLandingPage({ code }: { code: string }) {
  const invite = loadInvite(code);
  const expired = isExpired(invite);
  const program = `Residential ${programName(invite.type)}`;

  /**
   * Both buttons start the TIS at the Privacy Policy step. "Sign In" marks an
   * existing customer (signed in through the portal's own sign-in), so the TIS
   * starts from their account details and there is no password setup after payment.
   */
  function start(existing: boolean) {
    const draft = loadDraft(code);
    saveDraft(code, {
      ...draft,
      existing,
      idFileName: existing ? existingProfile(invite.email).idFileName : draft.existing ? null : draft.idFileName,
    });
    navigate(`apply/${code}/privacy`);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f9fafb] font-sans">
      <header className="border-0 border-b border-solid border-[#e9eaeb] bg-white px-4 lg:px-16">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center lg:px-8">
          <Logo />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <section className="flex w-full max-w-[560px] flex-col gap-6 rounded-xl border border-solid border-[#e9eaeb] bg-white p-6 shadow-[0_1px_1px_rgba(10,13,18,0.05)] sm:p-10">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <h1 className="m-0 text-2xl font-semibold leading-8 text-[#1448b3]">You are invited to apply</h1>
            <span className="rounded-full border border-solid border-[#d9d6fe] bg-[#f4f3ff] px-2 py-0.5 text-xs font-medium leading-[18px] text-[#5925dc]">
              {program}
            </span>
          </div>

          <div className="flex flex-col gap-3">
            <img src={propertyPhoto} alt={`${invite.project}`} className="block h-[162px] w-full rounded-[10px] object-cover" />
            <dl className="m-0 grid grid-cols-2 gap-x-8 gap-y-4 rounded-[10px] bg-[#f8f9fc] p-4">
              {[
                ["Unit", invite.unit],
                ["Project", invite.project],
                ["Seller", invite.seller],
                ["Application type", program],
              ].map(([label, value]) => (
                <div key={label} className="flex min-w-0 flex-col gap-1">
                  <dt className="text-xs leading-[18px] text-[#4b5563]">{label}</dt>
                  <dd className="m-0 text-sm font-medium leading-5 text-[#111827]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {expired ? (
            <p role="alert" className="m-0 rounded-[10px] border border-solid border-[#fecdca] bg-[#fef3f2] p-4 text-sm leading-5 text-[#b42318]">
              This link expired on {longDate(invite.expires)}. Please contact your seller to send you a new link.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              <button type="button" onClick={() => start(true)} className={`${primaryBtn} h-11 w-full`}>
                I have a myDMCIHomes account: Sign In
              </button>
              <button type="button" onClick={() => start(false)} className={`${secondaryBtn} h-11 w-full`}>
                I am a new client: Start my application
              </button>
            </div>
          )}

          <p className="m-0 text-center text-xs leading-[18px] text-[#535862]">
            New clients complete their application first. Your myDMCIHomes account will be created upon submission, and you can set your
            password afterward.
          </p>
        </section>
      </main>
    </div>
  );
}
