import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Deep ink / slate command-center base
        ink: {
          950: "#070A0F",
          900: "#0B0F16",
          850: "#10151E",
          800: "#151B26",
          750: "#1A2230",
          700: "#212B3B",
        },
        line: {
          DEFAULT: "rgba(148,163,184,0.12)",
          strong: "rgba(148,163,184,0.22)",
        },
        // Calm signal-teal accent (uptime / trust)
        signal: {
          50: "#ecfeff",
          200: "#a5f3fc",
          300: "#67e8f9",
          400: "#34d3e0",
          500: "#16b6c4",
          600: "#0d8f9b",
          700: "#0c727c",
        },
        // Semantic severity / decision states
        sev: {
          low: "#34d399",
          medium: "#fbbf24",
          high: "#fb923c",
          critical: "#f87171",
        },
        approve: "#34d399",
        reject: "#f87171",
        pending: "#fbbf24",
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 12px 40px -12px rgba(0,0,0,0.6)",
        glow: "0 0 0 1px rgba(22,182,196,0.25), 0 0 28px -6px rgba(22,182,196,0.35)",
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(148,163,184,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.05) 1px, transparent 1px)",
        "radial-fade":
          "radial-gradient(1200px 600px at 80% -10%, rgba(22,182,196,0.10), transparent 60%)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseDot: {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.22,1,0.36,1) both",
        "pulse-dot": "pulseDot 1.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
