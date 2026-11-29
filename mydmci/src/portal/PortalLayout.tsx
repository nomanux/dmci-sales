import type { ReactNode } from "react";
import { hrefFor, navigate } from "../router";
import logoSymbol from "../assets/logo-symbol.svg";
import logoText from "../assets/logo-text.svg";
import chevronDown16 from "../assets/icons/chevron-down-16.svg";
import chevronDown20 from "../assets/icons/chevron-down-20.svg";

/**
 * Lessee portal shell: top navigation and a centred page column.
 * Figma: DMCI-SID-Portal, "Header navigation" 164057:182699.
 */

export type PortalNavKey = "dashboard" | "applications" | "accounts" | "profile" | "receipts" | "bills";

const NAV: { key: PortalNavKey; label: string; route?: string; menu?: boolean }[] = [
  { key: "dashboard", label: "Dashboard", route: "dashboard" },
  { key: "applications", label: "Applications", route: "applications", menu: true },
  { key: "accounts", label: "Accounts" },
  { key: "profile", label: "Profile" },
  { key: "receipts", label: "Official Receipts" },
  { key: "bills", label: "Bills" },
];

/** Signed-in lessee for the prototype. */
const USER = { name: "John Doe", email: "john@example.com", initials: "JD" };

function link(route: string) {
  return {
    href: hrefFor(route),
    onClick: (e: React.MouseEvent) => {
      e.preventDefault();
      navigate(route);
    },
  };
}

export default function PortalLayout({
  active,
  children,
  background = "white",
}: {
  active: PortalNavKey;
  children: ReactNode;
  /** The dashboard sits on a light gray page; other screens are white. */
  background?: "white" | "gray";
}) {
  return (
    <div className={`min-h-screen font-sans ${background === "gray" ? "bg-[#fafafa]" : "bg-white"}`}>
      <header className="border-0 border-b border-solid border-[#e9eaeb] bg-white px-4 lg:px-16">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <a {...link("dashboard")} className="flex shrink-0 items-end gap-1.5" aria-label="DMCI Homes">
              <img src={logoSymbol} alt="" width={23.287} height={32} className="block h-8 w-[23.287px]" />
              <img src={logoText} alt="" width={145.088} height={20.037} className="block h-[20.037px] w-[145.088px]" />
            </a>
            <nav aria-label="Main" className="flex min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none]">
              {NAV.map((item) => {
                const isActive = item.key === active;
                const cls = `flex shrink-0 items-center gap-3 rounded-md px-3 py-2 text-base font-semibold leading-6 no-underline ${
                  isActive ? "bg-[#fafafa] text-[#1448b3]" : "bg-white text-[#414651] hover:bg-[#fafafa]"
                }`;
                const content = (
                  <>
                    {item.label}
                    {item.menu && <img src={chevronDown16} alt="" width={16} height={16} className="block size-4" />}
                  </>
                );
                return item.route ? (
                  <a key={item.key} {...link(item.route)} aria-current={isActive ? "page" : undefined} className={cls}>
                    {content}
                  </a>
                ) : (
                  <button key={item.key} type="button" className={`${cls} cursor-pointer border-0`}>
                    {content}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-4 p-2">
            <div className="flex items-center gap-2">
              <span className="relative flex size-10 items-center justify-center rounded-full bg-[#f5f5f5] text-base font-semibold leading-6 text-[#10398e]">
                <span aria-hidden className="absolute inset-0 rounded-full border-[0.75px] border-solid border-black/[0.08]" />
                {USER.initials}
              </span>
              <span className="hidden flex-col text-sm leading-5 xl:flex">
                <span className="font-semibold text-[#181d27]">{USER.name}</span>
                <span className="text-[#535862]">{USER.email}</span>
              </span>
            </div>
            <button
              type="button"
              aria-label="Account menu"
              className="flex size-8 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-1.5 hover:bg-[#fafafa]"
            >
              <img src={chevronDown20} alt="" width={20} height={20} className="block size-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 pb-16 pt-8 lg:px-16">{children}</main>
    </div>
  );
}
