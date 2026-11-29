import { useEffect, type ReactNode } from "react";
import { motion } from "motion/react";
import xClose from "../assets/icons/x-close.svg";
import dotWarning from "../assets/icons/dot-warning.svg";
import dotSuccess from "../assets/icons/dot-success.svg";
import dotError from "../assets/icons/dot-error.svg";

/**
 * Right-hand drawer used by the RTO / Leasing admin pages.
 * Figma: DMCI-SID-Portal 480px slide-outs.
 *   review: "Modal" on Docs-in / Credit Review (164005:151936, 163988:138126):
 *           divider under the body, spaced footer with large buttons.
 *   panel:  "Drawer" on Lease Contracts / Turnover Schedule (163988:138253,
 *           163988:138869): bordered footer with small buttons, larger subtitle.
 */

const DOT_TONES = {
  warning: { dot: dotWarning, cls: "border-[#fedf89] bg-[#fffaeb] text-[#b54708]" },
  success: { dot: dotSuccess, cls: "border-[#abefc6] bg-[#ecfdf3] text-[#067647]" },
  error: { dot: dotError, cls: "border-[#fecdca] bg-[#fef3f2] text-[#b42318]" },
} as const;

/** Pill badge with a leading status dot (Figma "Badge", dot variant). */
export function DotBadge({ tone, children }: { tone: keyof typeof DOT_TONES; children: string }) {
  const t = DOT_TONES[tone];
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-solid py-0.5 pl-1.5 pr-2 text-xs font-medium leading-[18px] ${t.cls}`}
    >
      <img src={t.dot} alt="" width={8} height={8} className="block size-2" />
      {children}
    </span>
  );
}

/** Radio with the drawer's brand-filled checked state. */
export function Radio<V extends string>({
  name,
  value,
  checked,
  onChange,
}: {
  name: string;
  value: V;
  checked: boolean;
  onChange: (v: V) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2 text-sm font-medium leading-5 text-[#414651]">
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} className="peer sr-only" />
      <span
        aria-hidden
        className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full peer-focus-visible:ring-4 peer-focus-visible:ring-[#1448b3]/20 ${
          checked ? "bg-[#10398e]" : "border border-solid border-[#d5d7da] bg-white"
        }`}
      >
        {checked && <span className="size-1.5 rounded-full bg-white" />}
      </span>
      {value}
    </label>
  );
}

export default function SideDrawer({
  title,
  badge,
  subtitle,
  closeLabel,
  onClose,
  footer,
  children,
  variant = "review",
}: {
  title: string;
  badge?: ReactNode;
  subtitle: ReactNode;
  closeLabel: string;
  onClose: () => void;
  footer: ReactNode;
  children: ReactNode;
  variant?: "review" | "panel";
}) {
  const panel = variant === "panel";
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex justify-end bg-[#0a0d12]/40 backdrop-blur-[3px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="side-drawer-title"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 380, damping: 40 }}
        className="flex h-full w-full max-w-[480px] flex-col bg-white shadow-[0_20px_24px_-4px_rgba(10,13,18,0.08),0_8px_8px_-4px_rgba(10,13,18,0.03),0_3px_3px_-1.5px_rgba(10,13,18,0.04)]"
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-0 border-b border-solid border-[#e9eaeb] py-[18px] pl-6 pr-3">
          <div className={`flex min-w-0 flex-1 flex-col ${panel ? "gap-1" : "gap-0.5"}`}>
            <div className="flex items-center gap-2.5">
              <h2 id="side-drawer-title" className="m-0 text-lg font-semibold leading-7 text-[#181d27]">
                {title}
              </h2>
              {badge}
            </div>
            <p className={`m-0 truncate ${panel ? "text-sm leading-5 text-[#535862]" : "text-xs leading-[18px] text-[#4b5563]"}`}>
              {subtitle}
            </p>
          </div>
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-2 hover:bg-[#fafafa]"
          >
            <img src={xClose} alt="" width={24} height={24} className="block size-6" />
          </button>
        </div>

        {/* Body */}
        <div
          className={`flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 ${
            panel ? "py-5" : "border-0 border-b border-solid border-[#e9eaeb] py-[18px]"
          }`}
        >
          {children}
        </div>

        {/* Footer */}
        <div className={`flex gap-3 px-6 ${panel ? "border-0 border-t border-solid border-[#e9eaeb] py-4" : "pb-6 pt-8"}`}>
          {footer}
        </div>
      </motion.aside>
    </motion.div>
  );
}
