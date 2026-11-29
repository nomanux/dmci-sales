import { hrefFor } from "../router";
import { loadInvite } from "../invite";
import ApplyLayout, { primaryBtn } from "./ApplyLayout";
import checkCircle from "../assets/icons/check-circle-success.svg";

/**
 * /mydmci/payment/:code/success: shown after "Proceed with Payment" (the
 * gateway checkout is simulated). No Figma frame; it points the client to
 * the "Set Up myDMCIHomes Account" email.
 */
export default function PaymentSuccessPage({ code }: { code: string }) {
  const invite = loadInvite(code);
  return (
    <ApplyLayout>
      <section className="mx-auto flex max-w-[560px] flex-col items-center gap-5 rounded-[20px] bg-white px-6 py-10 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-[#dcfae6]">
          <img src={checkCircle} alt="" width={18} height={18} className="block size-6" />
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="m-0 text-2xl font-bold leading-8 text-[#07389d]">Payment successful</h1>
          <p className="m-0 text-base leading-6 text-[#374151]">
            Your reservation fee of PHP28,210.00 was received. We sent the next step to{" "}
            <strong className="font-semibold">{invite.email}</strong>.
          </p>
          <p className="m-0 text-sm leading-5 text-[#535862]">Next step: open the email and set up your myDMCIHomes account.</p>
        </div>
        <a href={hrefFor("mail")} className={`${primaryBtn} no-underline`}>
          Open my email
        </a>
      </section>
    </ApplyLayout>
  );
}
