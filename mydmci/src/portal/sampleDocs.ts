import sampleIdPhoto from "@/assets/dummyid.png";
import { LESSEE, formatDate, formatPhp, type PortalApplication } from "./portalData";

/**
 * Sample files for the View buttons until real uploads are wired in.
 * Each one is an SVG drawn from the application's own data (unit, project,
 * contract), so the preview matches the screen it opens from.
 */

type DocApp = Pick<PortalApplication, "tisNo" | "project" | "unit" | "submitted" | "contract">;

const W = 600;
const FONT = "Inter, Arial, sans-serif";

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function toUri(svg: string) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function text(x: number, y: number, s: string, size = 13, weight = 400, fill = "#414651", anchor = "start") {
  return `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
}

/** Grey lines standing in for body text. */
function lines(x: number, y: number, count: number, width = W - 2 * x) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const w = i === count - 1 ? width * 0.6 : width * (0.86 + ((i * 7) % 10) / 100);
    out += `<rect x="${x}" y="${y + i * 14}" width="${Math.min(w, width)}" height="6" rx="3" fill="#e9eaeb"/>`;
  }
  return out;
}

function field(x: number, y: number, label: string, value: string) {
  return text(x, y, label, 10, 500, "#717680") + text(x, y + 17, value, 13, 600, "#181d27");
}

/** A handwritten-looking signature line. */
function signature(x: number, y: number, seed = 0) {
  const d = `M${x} ${y} c 12 -${18 + seed} 20 ${14 - seed} 30 -4 s 14 -${20 - seed} 24 2 s 18 ${10 + seed} 30 -10 s 12 8 22 0`;
  return `<path d="${d}" fill="none" stroke="#10398e" stroke-width="2" stroke-linecap="round"/>`;
}

function page(h: number, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}">
<rect width="${W}" height="${h}" fill="#fff"/><rect x="0.5" y="0.5" width="${W - 1}" height="${h - 1}" fill="none" stroke="#d5d7da"/>
${text(40, 44, "DMCI HOMES", 18, 800, "#10398e")}
<rect x="40" y="56" width="${W - 80}" height="2" fill="#10398e"/>
${body}
${text(W / 2, h / 2 + 40, "SAMPLE", 90, 800, "rgba(16,57,142,0.06)", "middle")}
</svg>`;
}

function receipt(app: DocApp) {
  const amount = formatPhp(app.contract?.advanceRental ?? 25000);
  return page(
    440,
    `${text(W - 40, 44, "PROVISIONAL RECEIPT", 13, 700, "#181d27", "end")}
${field(40, 92, "Receipt no.", `PR-${app.tisNo.slice(4)}`)}${field(320, 92, "Date", formatDate(app.submitted))}
${field(40, 142, "Received from", LESSEE.name)}${field(320, 142, "Application", app.tisNo)}
${field(40, 192, "Property", `${app.project}, ${app.unit}`)}${field(320, 192, "Payment method", "Online, GCash")}
<rect x="40" y="236" width="${W - 80}" height="64" rx="8" fill="#e8effe"/>
${text(60, 262, "Reservation (advance rental)", 12, 500, "#10398e")}
${text(60, 288, amount, 22, 800, "#10398e")}
${text(W - 60, 288, "PAID", 18, 800, "#079455", "end")}
${lines(40, 330, 3)}
${text(40, 410, "An Official Receipt replaces this once Finance posts the payment in D365.", 11, 400, "#717680")}`,
  );
}

function agreement(app: DocApp) {
  return page(
    800,
    `${text(W / 2, 100, "RESERVATION AGREEMENT", 18, 800, "#181d27", "middle")}
${text(W / 2, 122, `${app.tisNo} · Page 1 of 3`, 11, 400, "#717680", "middle")}
${field(40, 160, "Lessee", LESSEE.name)}${field(320, 160, "Property", `${app.project}, ${app.unit}`)}
${field(40, 210, "Reservation (advance rental)", formatPhp(app.contract?.advanceRental ?? 25000))}${field(320, 210, "Date signed", formatDate(app.submitted))}
${text(40, 272, "1. Reservation", 13, 700, "#181d27")}${lines(40, 284, 4)}
${text(40, 362, "2. Advance rental", 13, 700, "#181d27")}${lines(40, 374, 3)}
${text(40, 438, "3. Cancellation and refund", 13, 700, "#181d27")}${lines(40, 450, 5)}
${text(40, 542, "4. Data privacy", 13, 700, "#181d27")}${lines(40, 554, 3)}
${signature(60, 690)}
<rect x="40" y="700" width="220" height="1" fill="#414651"/>
${text(40, 718, `${LESSEE.name} (typed signature)`, 11, 500, "#414651")}
${text(40, 734, `Signed online on ${formatDate(app.submitted)}`, 10, 400, "#717680")}
<rect x="340" y="700" width="220" height="1" fill="#414651"/>
${text(340, 718, "DMCI Homes, authorized signatory", 11, 500, "#414651")}`,
  );
}

function tenantSheet(app: DocApp) {
  const row = (y: number, a: [string, string], b: [string, string]) => field(40, y, ...a) + field(320, y, ...b);
  const section = (y: number, s: string) =>
    `<rect x="40" y="${y}" width="${W - 80}" height="26" rx="4" fill="#f5f5f5"/>${text(52, y + 17, s, 12, 700, "#181d27")}`;
  return page(
    800,
    `${text(W / 2, 100, "TENANT INFORMATION SHEET", 18, 800, "#181d27", "middle")}
${text(W / 2, 122, `${app.tisNo} · Submitted ${formatDate(app.submitted)}`, 11, 400, "#717680", "middle")}
${section(146, "Lessee")}
${row(194, ["Full name", LESSEE.name], ["Birthday", "Jan 15, 1990"])}
${row(240, ["Civil status", "Married"], ["Nationality", "Filipino"])}
${row(286, ["Mobile no.", LESSEE.mobile], ["Email", LESSEE.email])}
${section(318, "Employment")}
${row(366, ["Employer", "DMCI Project Developers"], ["Job title", "Site Engineer"])}
${row(412, ["Monthly income", "PHP 50,001 to 100,000"], ["TIN", "123-456-789-000"])}
${section(444, "Co-lessee / spouse")}
${row(492, ["Full name", "Mary Doe"], ["Relationship", "Spouse"])}
${section(524, "Lease information")}
${row(572, ["Property", `${app.project}, ${app.unit}`], ["Lease term and rate", "12 months · PHP 25,000"])}
${section(604, "Emergency contact")}
${row(652, ["Name", "Ana Cruz"], ["Contact no.", "0918 111 2222"])}
${text(40, 740, "I confirm the information above is true and complete.", 11, 400, "#717680")}
${signature(380, 744, 4)}`,
  );
}

function leaseContract(app: DocApp) {
  const c = app.contract;
  return page(
    800,
    `${text(W / 2, 100, "CONTRACT OF LEASE", 18, 800, "#181d27", "middle")}
${text(W / 2, 122, `${c?.contractNo ?? "LC-0000"} · ${c?.status ?? "Draft"} · Page 1 of 6`, 11, 400, "#717680", "middle")}
${field(40, 160, "Lessee", LESSEE.name)}${field(320, 160, "Property", `${app.project}, ${app.unit}`)}
${field(40, 210, "Lease term", `${c?.termMonths ?? 12} months from ${c ? formatDate(c.leaseStart) : "-"}`)}${field(320, 210, "Monthly rent", formatPhp(c?.monthlyRent ?? 25000))}
${field(40, 260, "Security deposit", formatPhp(c?.securityDeposit ?? 50000))}${field(320, 260, "Advance rental", `${formatPhp(c?.advanceRental ?? 25000)} (paid)`)}
${text(40, 322, "1. Leased premises", 13, 700, "#181d27")}${lines(40, 334, 3)}
${text(40, 398, "2. Term and rent", 13, 700, "#181d27")}${lines(40, 410, 4)}
${text(40, 476, "3. Security deposit", 13, 700, "#181d27")}${lines(40, 488, 3)}
${text(40, 552, "4. Use of the unit and house rules", 13, 700, "#181d27")}${lines(40, 564, 4)}
${c?.signature ? signature(60, 690, 2) : ""}
<rect x="40" y="700" width="220" height="1" fill="#414651"/>
${text(40, 718, c?.signature ? `${c.signature.name}, Lessee` : "Lessee", 11, 500, "#414651")}
<rect x="340" y="700" width="220" height="1" fill="#414651"/>
${text(340, 718, "DMCI Homes, Lessor", 11, 500, "#414651")}
${text(40, 770, "Prepared in D365 F&O. Sample text only.", 10, 400, "#717680")}`,
  );
}

/** Preview for a document name, or undefined when there is no sample for it. */
export function samplePreview(name: string, app: DocApp): string | undefined {
  const n = name.toLowerCase();
  if (n.includes("reservation fee") || n.includes("reservation payment")) return toUri(receipt(app));
  if (n.includes("reservation agreement")) return toUri(agreement(app));
  if (n.includes("valid id")) return sampleIdPhoto;
  if (n.includes("tenant information")) return toUri(tenantSheet(app));
  if (n.includes("contract")) return toUri(leaseContract(app));
  return undefined;
}
