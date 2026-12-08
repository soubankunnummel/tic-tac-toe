import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",
        ink: "var(--ink)",
        "ink-muted": "var(--ink-muted)",
        border: "var(--border)",
        "accent-x": "var(--accent-x)",
        "accent-o": "var(--accent-o)",
        "accent-win": "var(--accent-win)",
      },
      boxShadow: {
        theme: "var(--shadow-card)",
        cell: "var(--shadow-cell)",
      },
      borderRadius: {
        theme: "var(--radius-card)",
        cell: "var(--radius-cell)",
      },
    },
  },
  plugins: [],
};

export default config;
