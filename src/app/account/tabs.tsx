"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * The account's tabs, with the current one underlined in the same blue as the main menu.
 * They scroll sideways on a narrow phone rather than wrapping.
 */
export function AccountTabs({ saved, prayer }: { saved: number; prayer: number }) {
  const pathname = usePathname();
  const tabs = [
    { href: "/account", label: "Overview" },
    { href: "/account/saved", label: "Saved", count: saved },
    { href: "/account/prayer", label: "Prayer requests", count: prayer },
    { href: "/account/settings", label: "Settings" },
  ];
  return (
    <nav aria-label="Your account" className="-mx-5 mt-9 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:mt-11 md:px-0 [&::-webkit-scrollbar]:hidden">
      <ul className="flex gap-7 md:gap-9">
        {tabs.map((tab) => {
          const current = pathname === tab.href;
          return (
            <li key={tab.href} className="shrink-0">
              <Link
                href={tab.href}
                aria-current={current ? "page" : undefined}
                className={`group relative flex items-center gap-2 pb-3 text-base transition-colors ${current ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="rounded-full bg-ink/[0.07] px-2 py-px text-xs font-semibold tabular-nums text-ink">{tab.count}</span>
                )}
                {/* The underline: drawn for the current tab, drawn in on hover for the others */}
                <span
                  aria-hidden
                  className={`absolute inset-x-0 bottom-0 h-0.5 origin-left rounded-full bg-[#0a84ff] transition-[scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    current ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
