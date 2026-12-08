import type { ThemeId } from "@/types/game";

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  tagline: string;
  swatches: [string, string, string];
}

export const THEMES: ThemeMeta[] = [
  {
    id: "zen",
    name: "Zen Ink",
    tagline: "Washi paper & vermilion stamp",
    swatches: ["#F6F3EC", "#D94126", "#254B7C"],
  },
  {
    id: "neon",
    name: "Synthwave",
    tagline: "Obsidian grid & laser glow",
    swatches: ["#090912", "#FF2E93", "#00F0FF"],
  },
  {
    id: "matcha",
    name: "Matcha Clay",
    tagline: "Kiln porcelain & sage glaze",
    swatches: ["#F2F5EF", "#3F6A4A", "#C86D51"],
  },
  {
    id: "glass",
    name: "Midnight",
    tagline: "Aurora glass & amber iris",
    swatches: ["#0B1120", "#F59E0B", "#A78BFA"],
  },
];

export const DEFAULT_THEME: ThemeId = "zen";
