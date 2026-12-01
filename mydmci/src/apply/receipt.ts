import type { TisDraft } from "./tisData";

/** "₱28,210" (whole pesos) or "₱28,210.50". */
export function peso(n: number) {
  return `₱${n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

/** "PHP28,210.00". */
export function php(n: number) {
  return `PHP${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function belowThousand(n: number): string {
  const parts: string[] = [];
  if (n >= 100) {
    parts.push(`${ONES[Math.floor(n / 100)]} Hundred`);
    n %= 100;
  }
  if (n >= 20) {
    parts.push(TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : ""));
  } else if (n > 0) {
    parts.push(ONES[n]);
  }
  return parts.join(" ");
}

/** Whole pesos in words, e.g. 28210 -> "Twenty Eight Thousand Two Hundred Ten". */
export function amountInWords(amount: number): string {
  let n = Math.floor(amount);
  if (n === 0) return "Zero";
  const scales = ["", " Thousand", " Million", " Billion"];
  const parts: string[] = [];
  for (let i = 0; n > 0; i++, n = Math.floor(n / 1000)) {
    const chunk = n % 1000;
    if (chunk) parts.unshift(belowThousand(chunk) + scales[i]);
  }
  return parts.join(" ");
}

/** The confirmed online payment, or a sample one when the page is opened directly. */
export function receiptPayment(draft: TisDraft) {
  return draft.onlinePayment ?? { paymentId: "8c35734c-c3c7-4fd7-b4df-da8a348a0d60", amount: 28210, paidAt: new Date().toISOString() };
}
