"use client";

import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { setThemeChoice, useThemeChoice, type ThemeChoice } from "@/lib/theme";

const options: { value: ThemeChoice; label: string; Icon: LucideIcon }[] = [
  { value: "auto", label: "Auto", Icon: Monitor },
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
];

/**
 * Light / Dark / Auto: in the menu drawer (dark in both modes, `tone="night"`) and in account
 * settings (on the page, `tone="page"`). Auto follows the device; the choice is remembered on
 * this device.
 */
export function ThemeSwitch({ tone = "night", label = true }: { tone?: "night" | "page"; label?: boolean }) {
  const choice = useThemeChoice();
  const night = tone === "night";
  const labelId = `theme-label-${tone}`;
  return (
    <div className={`flex items-center gap-4 ${label ? "justify-between" : ""}`}>
      <span id={labelId} className={label ? "text-[0.92rem] text-night-text" : "sr-only"}>
        Appearance
      </span>
      <div role="radiogroup" aria-labelledby={labelId} className={`flex gap-1 rounded-squircle-xs p-1 ${night ? "bg-white/[0.06]" : "bg-ink/[0.06]"}`}>
        {options.map(({ value, label, Icon }) => {
          const on = choice === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setThemeChoice(value)}
              // Squircle corners sized to sit evenly inside the group's (12px squircle, 4px padding)
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[3px] px-2.5 supports-[corner-shape:squircle]:rounded-[8px] supports-[corner-shape:squircle]:[corner-shape:squircle] text-[0.8rem] font-semibold transition-colors ${
                night
                  ? on
                    ? "bg-white text-coal"
                    : "text-night-text hover:bg-white/10 hover:text-white"
                  : on
                    ? "bg-paper text-ink shadow-[0_1px_3px_rgba(0,0,0,0.12)]"
                    : "text-muted hover:text-ink"
              }`}
            >
              <Icon aria-hidden className="size-3.5" />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
