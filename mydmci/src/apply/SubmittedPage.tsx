import { hrefFor } from "../router";
import { loadInvite } from "../invite";
import ApplyLayout, { primaryBtn } from "./ApplyLayout";
import { loadDraft } from "./tisData";
import checkCircle from "../assets/icons/check-circle-success.svg";

/**
 * /mydmci/apply/:code/submitted: shown after the TIS is submitted. There is
 * no Figma frame for this screen; it points the client to the confirmation
 * email, which carries the next step (Reservation Agreement).
 */
export default function SubmittedPage({ code }: { code: string }) {
  const invite = loadInvite(code);
  const draft = loadDraft(code);

  return (
    <ApplyLayout>
      <section className="mx-auto flex max-w-[560px] flex-col items-center gap-5 rounded-[20px] bg-white px-6 py-10 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-[#dcfae6]">
          <img src={checkCircle} alt="" width={18} height={18} className="block size-6" />
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="m-0 text-2xl font-bold leading-8 text-[#07389d]">Application submitted</h1>
          <p className="m-0 text-base leading-6 text-[#374151]">
            Thank you. We sent your registration details to <strong className="font-semibold">{invite.email}</strong>.
            {draft.registrationNo && (
              <>
                {" "}
                Your client registration no. is <strong className="font-semibold">{draft.registrationNo}</strong>.
              </>
            )}
          </p>
          <p className="m-0 text-sm leading-5 text-[#535862]">Next step: open the email and sign your Reservation Agreement.</p>
        </div>
        <a href={hrefFor("mail")} className={`${primaryBtn} no-underline`}>
          Open my email
        </a>
      </section>
    </ApplyLayout>
  );
}
