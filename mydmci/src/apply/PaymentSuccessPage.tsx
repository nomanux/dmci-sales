import type { ReactNode } from "react";
import { hrefFor } from "../router";
import { loadDraft } from "./tisData";
import { loadInvite } from "../invite";
import ApplyLayout, { primaryBtn } from "./ApplyLayout";
import dotWarning from "../assets/icons/dot-warning.svg";
import dotSuccess from "../assets/icons/dot-success.svg";
import { DownloadIcon } from "@/icons";
import { amountInWords, peso, receiptPayment } from "./receipt";

/**
 * /mydmci/payment/:code/success: shown after "Proceed with Payment" (the
 * gateway checkout is simulated). No Figma frame; it points the client to
 * the "Set Up myDMCIHomes Account" email.
 */
export default function PaymentSuccessPage({ code }: { code: string }) {
  const draft = loadDraft(code);
  // Manual payment: Treasury still has to confirm the slip.
  // Figma: DMCI-SID-Portal "Choose Payment Type_Offline Payment_Submitted" 163904:108633.
  if (draft.paymentPending) return <PaymentSubmittedPage code={code} />;
  return <OnlineReceiptPage code={code} />;
}

/**
 * Online payment confirmed by the gateway: the reservation receipt, with Download
 * for the receipt document (Figma "Downloaded Online Receipt" 163901:107296).
 */
function OnlineReceiptPage({ code }: { code: string }) {
  const invite = loadInvite(code);
  const payment = receiptPayment(loadDraft(code));
  return (
    <ApplyLayout>
      <section className="flex flex-col items-center rounded-[20px] bg-white">
        <div className="flex w-full flex-col items-center px-5 py-5 text-center">
          <h1 className="m-0 pb-3 text-2xl font-bold leading-8 text-[#1448b3]">Reservation Payment - Receipt</h1>
          <p className="m-0 max-w-[768px] text-base leading-6 text-[#414651]">Payment confirmed. You can now review your reservation details below.</p>
        </div>
        <div className="flex w-full max-w-[640px] flex-col items-center gap-6 px-5 pb-8 pt-5">
          <div className="flex w-full flex-wrap items-center justify-center gap-x-2 rounded-xl border border-solid border-[#1448b3] bg-white px-4 py-4 text-lg leading-7">
            <span className="text-[#535862]">Payment ID:</span>
            <span className="break-all font-semibold text-[#1448b3]">{payment.paymentId}</span>
          </div>
          <div className="flex w-full flex-col gap-2 rounded-2xl border border-solid border-[#f3f4f6] bg-[#f3f4f6] px-4 py-6">
            <div className="flex items-center gap-2 rounded-xl border border-solid border-[#8cadf2] bg-white p-4 text-base leading-6">
              <span className="min-w-0 flex-1 text-[#374151]">Holding ID</span>
              <span className="font-bold text-[#111827]">HLD0327518</span>
            </div>
            <div className="flex flex-col gap-2 px-2">
              <SummaryRow label="Customer Account No.">B000208311</SummaryRow>
              <SummaryRow label="Customer Name">John Doe</SummaryRow>
              <SummaryRow label="Property">{invite.project}</SummaryRow>
              <SummaryRow label="Property Unit">{invite.unit}</SummaryRow>
              <SummaryRow label="Result">
                <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-solid border-[#079455] py-0.5 pl-1.5 pr-2 text-xs font-medium leading-[18px] text-[#067647]">
                  <img src={dotSuccess} alt="" width={8} height={8} className="block size-2" />
                  SUCCESS
                </span>
              </SummaryRow>
              <SummaryRow label="Message">Transaction Successful!</SummaryRow>
              <SummaryRow label="Amount" wrap>
                {amountInWords(payment.amount)} ({peso(payment.amount)})
              </SummaryRow>
              <SummaryRow label="Description" wrap>
                Reservation fee for {invite.unit}
              </SummaryRow>
            </div>
          </div>
          <button
            type="button"
            onClick={() => window.open(hrefFor(`payment/${code}/receipt`), "_blank", "noopener")}
            className={`${primaryBtn} gap-1.5`}
          >
            <DownloadIcon className="size-5" />
            Download
          </button>
        </div>
      </section>
    </ApplyLayout>
  );
}

/** One "Label : value" line of the submitted summary. */
function SummaryRow({ label, children, wrap = false }: { label: string; children: ReactNode; wrap?: boolean }) {
  return (
    <div className={`flex gap-2 py-0.5 text-sm leading-5 ${wrap ? "items-start" : "h-6 items-center"}`}>
      <span className="w-[160px] shrink-0 font-semibold text-[#6b7280]">{label}</span>
      <span aria-hidden className="font-semibold text-[#6b7280]">
        :
      </span>
      <span className={`min-w-0 flex-1 text-right text-[#111827] ${wrap ? "" : "truncate"}`}>{children}</span>
    </div>
  );
}

/**
 * Manual payment submitted: Treasury still has to confirm the deposit slip,
 * so the reservation shows as Pending. Figma 163904:108633.
 */
function PaymentSubmittedPage({ code }: { code: string }) {
  const invite = loadInvite(code);
  return (
    <ApplyLayout>
      <section className="flex flex-col items-center rounded-[20px] bg-white">
        <div className="flex w-full flex-col items-center px-5 py-5 text-center">
          <h1 className="m-0 pb-3 text-2xl font-bold leading-8 text-[#1448b3]">Submitted for Payment Confirmation</h1>
          <p className="m-0 max-w-[768px] text-base leading-6 text-[#414651]">
            Treasury will verify your deposit, usually within 1–2 banking days. We'll notify you by email and in-app once confirmed.
          </p>
        </div>
        <div className="flex w-full max-w-[640px] flex-col items-center px-5 pb-8 pt-5">
          <div className="flex w-full flex-col gap-2 rounded-2xl border border-solid border-[#f3f4f6] bg-[#f3f4f6] px-4 py-6">
            <div className="flex items-center gap-2 rounded-xl border border-solid border-[#8cadf2] bg-white p-4 text-base leading-6">
              <span className="min-w-0 flex-1 text-[#374151]">Holding ID</span>
              <span className="font-bold text-[#111827]">HLD0327518</span>
            </div>
            <div className="flex flex-col gap-2 px-2">
              <SummaryRow label="Customer Account No.">B000208311</SummaryRow>
              <SummaryRow label="Customer Name">John Doe</SummaryRow>
              <SummaryRow label="Property">{invite.project}</SummaryRow>
              <SummaryRow label="Property Unit">{invite.unit}</SummaryRow>
              <SummaryRow label="Result">
                <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-solid border-[#dc6803] py-0.5 pl-1.5 pr-2 text-xs font-medium leading-[18px] text-[#b54708]">
                  <img src={dotWarning} alt="" width={8} height={8} className="block size-2" />
                  Pending
                </span>
              </SummaryRow>
              <SummaryRow label="Message">Pending Treasury Confirmation</SummaryRow>
              <SummaryRow label="Amount" wrap>
                Twenty Eight Thousand (₱28,000)
              </SummaryRow>
              <SummaryRow label="Description" wrap>
                Reservation fee for {invite.unit}
              </SummaryRow>
            </div>
          </div>
        </div>
      </section>
    </ApplyLayout>
  );
}
