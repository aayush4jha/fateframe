import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        midnight: {
          950: "#05030d",
          900: "#0a0616",
          800: "#120a26",
          700: "#1a0f3a",
        },
        violet: {
          glow: "#8b5cf6",
          electric: "#a855f7",
          deep: "#4c1d95",
        },
        gold: {
          500: "#d4af37",
          400: "#e6c158",
          300: "#f0d070",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      animation: {
        "scan-vertical": "scan-vertical 2.4s ease-in-out infinite",
        "scan-horizontal": "scan-horizontal 3s ease-in-out infinite",
        "pulse-glow": "pulse-glow 2.2s ease-in-out infinite",
        "float-slow": "float-slow 7s ease-in-out infinite",
        "shimmer": "shimmer 3s linear infinite",
        "reveal-fade": "reveal-fade 1.2s cubic-bezier(.2,.9,.2,1) forwards",
      },
      keyframes: {
        "scan-vertical": {
          "0%, 100%": { transform: "translateY(-100%)", opacity: "0" },
          "10%, 90%": { opacity: "1" },
          "50%": { transform: "translateY(100%)", opacity: "1" },
        },
        "scan-horizontal": {
          "0%, 100%": { transform: "translateX(-100%)" },
          "50%": { transform: "translateX(100%)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.6", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.05)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "reveal-fade": {
          "0%": { opacity: "0", transform: "translateY(20px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
