import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#f0f5fb",
          100: "#dce7f4",
          200: "#b9cfe8",
          300: "#8aaed6",
          400: "#5a8bc0",
          500: "#386ea8",
          600: "#27578d",
          700: "#1f4573",
          800: "#1a3a5f",
          900: "#0f2744",
          950: "#091a30",
        },
        cyan: {
          50: "#ecfeff",
          100: "#cffafe",
          400: "#22d3ee",
          500: "#06b6d4",
          600: "#0891b2",
        },
        gold: {
          50: "#fff9e8",
          100: "#ffefd6",
          400: "#f5c84b",
          500: "#f5b400",
          600: "#c98d00",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-manrope)", "var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15,39,68,0.06), 0 8px 24px -8px rgba(15,39,68,0.12)",
        lift: "0 4px 12px rgba(15,39,68,0.10), 0 16px 40px -12px rgba(15,39,68,0.20)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};
export default config;
