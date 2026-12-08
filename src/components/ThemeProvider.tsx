"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_THEME, THEMES } from "@/lib/themes";
import type { ThemeId } from "@/types/game";

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  muted: boolean;
  toggleMute: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: DEFAULT_THEME,
  setTheme: () => {},
  muted: false,
  toggleMute: () => {},
});

const THEME_STORAGE_KEY = "xo_studio_theme";
const MUTE_STORAGE_KEY = "xo_studio_muted";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);
  const [muted, setMuted] = useState<boolean>(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
    if (savedTheme && THEMES.some((t) => t.id === savedTheme)) {
      setThemeState(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    } else {
      document.documentElement.setAttribute("data-theme", DEFAULT_THEME);
    }

    const savedMute = localStorage.getItem(MUTE_STORAGE_KEY);
    if (savedMute === "true") {
      setMuted(true);
    }
  }, []);

  const setTheme = (next: ThemeId) => {
    setThemeState(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_STORAGE_KEY, next);
  };

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      localStorage.setItem(MUTE_STORAGE_KEY, String(next));
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, muted, toggleMute }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
