import { useEffect, type ReactNode } from "react";
import { loadInvite } from "../invite";
import { loadDraft } from "./tisData";
import { amountInWords, php, receiptPayment } from "./receipt";
import logoSymbol from "../assets/logo-symbol.svg";
import logoText from "../assets/logo-text.svg";
import divider from "../assets/icons/email-divider.svg";

/**
 * /mydmci/payment/:code/receipt: the online payment receipt document, opened by
 * Download on the receipt page. It opens the browser print dialog, where the
 * client saves it as a PDF.
 * Figma: DMCI-SID-Portal "Downloaded Online Receipt" 163901:107296.
 */

function Line({ label, children, strong = false, wrap = false }: { label: string; children: ReactNode; strong?: boolean; wrap?: boolean }) {
  return (
    <div className={`flex gap-2 py-0.5 text-sm leading-5 ${wrap ? "items-start" : "h-6 items-center"}`}>
      <span className="w-[160px] shrink-0 font-semibold text-[#6b7280]">{label}</span>
      <span aria-hidden className="font-semibold text-[#6b7280]">
        :
      </span>
      <span className={`min-w-0 flex-1 text-right text-[#111827] ${strong ? "font-semibold" : ""} ${wrap ? "" : "truncate"}`}>{children}</span>
    </div>
  );
}

const Divider = () => <img src={divider} alt="" width={528} height={1} className="block h-px w-full" />;

export default function PaymentReceiptDocument({ code }: { code: string }) {
  const invite = loadInvite(code);
  const payment = receiptPayment(loadDraft(code));

  useEffect(() => {
    document.title = `DMCI Homes receipt ${payment.paymentId}`;
    // Let the fonts and images settle, then offer Save as PDF.
    const t = window.setTimeout(() => window.print(), 400);
    return () => window.clearTimeout(t);
  }, [payment.paymentId]);

  return (
    <main className="min-h-screen bg-white font-sans print:min-h-0">
      <article className="mx-auto flex w-full max-w-[640px] flex-col bg-white p-8">
        <header className="flex justify-center p-6">
          <span className="flex items-end gap-1.5" aria-label="DMCI Homes">
            <img src={logoSymbol} alt="" width={23.287} height={32} className="block h-8 w-[23.287px]" />
            <img src={logoText} alt="" width={145.088} height={20.037} className="block h-[20.037px] w-[145.088px]" />
          </span>
        </header>

        <div className="flex flex-col items-center text-center">
          <h1 className="m-0 pb-1.5 text-2xl font-bold leading-8 text-[#414651]">Payment Receipt</h1>
          <p className="m-0 text-base leading-6 text-[#414651]">Reservation Payment Confirmation</p>
        </div>

        <div className="flex flex-col gap-4 px-6 pb-4 pt-6">
          <div className="flex items-center gap-2">
            <span className="w-[160px] shrink-0 text-sm font-medium uppercase leading-5 text-[#181d27]">Payment ID</span>
            <span className="text-base font-medium leading-5 text-[#181d27]">:</span>
            <span className="break-all text-base font-medium leading-6 text-[#07389d]">{payment.paymentId}</span>
          </div>
          <Divider />

          <section className="flex flex-col gap-4">
            <h2 className="m-0 text-sm font-medium uppercase leading-5 text-[#181d27]">Receipt details</h2>
            <div className="flex flex-col gap-2">
              <Line label="Holding ID" strong>
                HLD0327518
              </Line>
              <Line label="Customer Account No.">B000208311</Line>
              <Line label="Customer Name">John Doe</Line>
              <Line label="Property">{invite.project}</Line>
              <Line label="Property Unit">{invite.unit}</Line>
              <Line label="Description" wrap>
                Reservation fee for {invite.unit}
              </Line>
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="m-0 text-sm font-medium uppercase leading-5 text-[#181d27]">Payment status</h2>
            <div className="flex flex-col gap-2">
              <Line label="Result">
                <span className="inline-flex items-center rounded-full border border-solid border-[#abefc6] bg-[#ecfdf3] px-2 py-0.5 text-xs font-medium leading-[18px] text-[#067647]">
                  SUCCESS
                </span>
              </Line>
              <Line label="Message">Transaction Successful!</Line>
            </div>
          </section>
          <Divider />

          <div className="flex flex-col items-center gap-0.5 rounded-2xl bg-[#ecfdf3] px-6 py-3 text-center">
            <span className="text-sm uppercase leading-5 text-[#181d27]">Amount paid</span>
            <span className="text-xl font-bold leading-[30px] text-[#079455]">{php(payment.amount)}</span>
            <span className="text-xs italic leading-4 text-[#079455]">({amountInWords(payment.amount)} Pesos)</span>
          </div>
          <Divider />

          <div className="flex flex-col gap-1 text-sm leading-5">
            <span className="font-semibold text-[#6b7280]">Description</span>
            <span className="uppercase text-[#111827]">(HLD0327518) Reservation fee for {invite.unit}</span>
          </div>
          <Divider />
        </div>

        <footer className="flex flex-col items-center gap-8 px-6 pt-5 text-center text-xs">
          <p className="m-0 flex flex-col text-[#a4a7ae]">
            <span className="italic leading-5">This is a computer-generated receipt. No signature required.</span>
            <span className="leading-5">Generated: {new Date(payment.paidAt).toLocaleString("en-US")}</span>
          </p>
          <p className="m-0 leading-[18px] text-[#181d27]">Thank you for choosing DMCI Homes!</p>
        </footer>
      </article>
    </main>
  );
}
