"use client";

import Link from "next/link";
import { Volume2, VolumeX, Palette } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { THEMES } from "@/lib/themes";

export function Navbar() {
  const { theme, setTheme, muted, toggleMute } = useTheme();

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface shadow-cell transition-transform group-hover:scale-105">
            <span className="font-display text-sm font-bold tracking-tight">
              <span className="text-accent-x">X</span>
              <span className="text-accent-o">O</span>
            </span>
          </span>
          <div className="leading-tight">
            <span className="block font-display text-base font-bold tracking-tight text-ink">
              XO Studio
            </span>
            <span className="block text-[11px] font-medium text-ink-muted">
              Real-Time Pusher Arena
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-1 rounded-full border border-border bg-surface p-1 shadow-cell"
            role="radiogroup"
            aria-label="Select visual theme"
          >
            <span className="hidden items-center pl-2 pr-1 text-ink-muted sm:flex">
              <Palette className="h-3.5 w-3.5" />
            </span>
            {THEMES.map((item) => {
              const active = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTheme(item.id)}
                  title={`${item.name} — ${item.tagline}`}
                  aria-checked={active}
                  role="radio"
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-all ${
                    active
                      ? "bg-surface-2 text-ink shadow-sm ring-1 ring-border"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <span className="flex -space-x-1">
                    <span
                      className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15"
                      style={{ backgroundColor: item.swatches[1] }}
                    />
                    <span
                      className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15"
                      style={{ backgroundColor: item.swatches[2] }}
                    />
                  </span>
                  <span className="hidden md:inline">{item.name}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
            title={muted ? "Unmute sounds" : "Mute sounds"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-ink-muted shadow-cell transition-colors hover:bg-surface-2 hover:text-ink"
          >
            {muted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
