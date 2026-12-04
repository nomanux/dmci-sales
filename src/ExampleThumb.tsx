/**
 * Example photo card from Figma (Verify Your Identity / Capture Live Selfie):
 * a light dotted tile holding the photo in a white frame with a red (bad) or
 * green (good) edge, and a ✕ / ✓ badge on the frame's top-right corner.
 * Clicking opens the full-size preview; the label is the tooltip and the
 * accessible name, since the card has no visible caption.
 * Proportions are percentages of Figma's 221×130 card, so it scales with the row.
 */

function Tick() {
  return (
    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 6L9 17L4 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Cross() {
  return (
    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M18 6L6 18M6 6L18 18" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ExampleThumb({
  photo,
  label,
  ok,
  onClick,
  inset = "id",
}: {
  photo: string;
  label: string;
  /** Good example (green ✓) rather than a bad one (red ✕). */
  ok: boolean;
  onClick: () => void;
  /** How far the photo sits inside its frame: ID cards fill more of it than selfies (Figma). */
  inset?: "id" | "selfie";
}) {
  return (
    <button
      type="button"
      aria-label={"View example: " + label}
      title={label}
      onClick={onClick}
      className="relative block w-full aspect-[221/130] cursor-zoom-in rounded-md border-0 p-0 bg-[#f7f7f7] bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] bg-[length:10px_10px] transition-transform duration-150 hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2"
    >
      {/* Percentage padding is measured against the card's width, top and bottom too. */}
      <span
        style={{ padding: inset === "id" ? "2.9% 7.2%" : "4.3% 8.3%" }}
        className={`absolute left-[7%] right-[7%] top-[5.7%] bottom-[5.7%] flex items-center justify-center rounded-[3px] border-[1.5px] bg-white ${
          ok ? "border-[#17b26a]" : "border-[#f04438]"
        }`}
      >
        <img className="block h-full w-full rounded-md object-cover" src={photo} alt={(ok ? "Good example: " : "Bad example: ") + label} />
        <span
          aria-hidden="true"
          className={`absolute -right-1 -top-1 flex h-3 w-3 md:h-4 md:w-4 items-center justify-center rounded-full ${
            ok ? "bg-[#17b26a]" : "bg-[#f04438]"
          }`}
        >
          {ok ? <Tick /> : <Cross />}
        </span>
      </span>
    </button>
  );
}
