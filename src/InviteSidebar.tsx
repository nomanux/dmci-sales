/**
 * The right-hand column of Create Client Invite and Invite Details: rates
 * read from D365 for the unit and parking, and the link rules note.
 * Figma: DMCI-SID-Portal 163746:139249 / 163761:122405.
 */

/** Read from D365 for the selected unit and parking (sample values). */
const D365_RATES = [
  ["Lease Rate/Month", "PHP 25,000"],
  ["Parking Rate/Month", "PHP 3,500"],
  ["Reservation Fee (1 month)", "PHP 28,500"],
  ["Security Deposit (2 months)", "PHP 3,500"],
  ["Utility Bill Deposit", "PHP 5,000"],
];

/** `showRates` false hides the D365 rates card (Invite Details shows only the link rules). */
export default function InviteSidebar({ showRates = true }: { showRates?: boolean }) {
  return (
    <div className="flex flex-col gap-5">
      {showRates && (
      <section className="card px-4 py-4">
        <h2 className="text-base font-semibold text-gray-900">From D365 (read only)</h2>
        <p className="mb-1 text-xs text-gray-600">Pulled for the selected unit and parking</p>
        <dl className="m-0">
          {D365_RATES.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-3 border-b border-gray-100 py-3 last:border-b-0">
              <dt className="text-xs text-gray-600">{k}</dt>
              <dd className="m-0 text-sm font-semibold text-gray-900">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      )}
      <section className="rounded-xl border border-[#98b9ff] bg-[#eef4ff] px-4 py-3 text-sm text-primary-600">
        <h2 className="mb-1 text-sm font-semibold text-primary-700">Link rules</h2>
        <p className="m-0">
          Expires 1 day after sending. You can edit or cancel until the TIS is submitted. If another client submits a TIS for this unit first,
          this link shows "unit no longer available".
        </p>
      </section>
    </div>
  );
}
