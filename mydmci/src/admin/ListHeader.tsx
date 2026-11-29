import type { ReactNode } from "react";
import Button from "@/Button";
import searchLg from "../assets/icons/search-lg.svg";
import filterLines from "../assets/icons/filter-lines.svg";
import share06 from "../assets/icons/share-06.svg";

/**
 * Title, item count, search, Filter and (optionally) Export above an admin
 * table. Figma: DMCI-SID-Portal "Table Header".
 */
export default function ListHeader({
  title,
  count,
  query,
  onQueryChange,
  exportable = false,
  children,
}: {
  title: string;
  count: number;
  query: string;
  onQueryChange: (q: string) => void;
  exportable?: boolean;
  /** Extra actions after Filter / Export. */
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-col">
        <h1 className="m-0 text-xl font-semibold leading-[30px] text-[#181d27]">{title}</h1>
        <p className="m-0 text-xs leading-[18px] text-[#535862]">{count} items are available</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex h-9 w-40 items-center gap-2 rounded-lg border border-solid border-[#d5d7da] bg-white px-3 shadow-[0_1px_2px_rgba(10,13,18,0.05)] focus-within:border-[#2b68e5]">
          <img src={searchLg} alt="" width={20} height={20} className="block size-5 shrink-0" />
          <span className="sr-only">Search {title}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search"
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm leading-5 text-[#181d27] outline-none placeholder:text-[#717680]"
          />
        </label>
        <Button variant="secondary" size="sm" className="h-9 gap-1 shadow-[0_1px_2px_rgba(10,13,18,0.05)]">
          <img src={filterLines} alt="" width={20} height={20} className="block size-5" />
          Filter
        </Button>
        {exportable && (
          <Button variant="secondary" size="sm" className="h-9 gap-1 shadow-[0_1px_2px_rgba(10,13,18,0.05)]">
            <img src={share06} alt="" width={20} height={20} className="block size-5" />
            Export
          </Button>
        )}
        {children}
      </div>
    </div>
  );
}
