/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Navy Blue and White SaaS Design System
        navy: {
          DEFAULT: "#101F3C",
          50: "#F0F4FA",
          100: "#DCE6F5",
          200: "#B8CCE9",
          700: "#1A2F57",
          800: "#142546",
          900: "#101F3C",
          950: "#0A1427",
        },
        background: "#F1F5F9",
        surface: "#FFFFFF",
        "surface-container": "#F8FAFC",
        "surface-container-low": "#F1F5F9",
        "surface-container-high": "#E2E8F0",
        "on-background": "#0F172A",
        "on-surface": "#0F172A",
        "on-surface-variant": "#64748B",
        outline: "#94A3B8",
        "outline-variant": "#E2E8F0",

        // Primary Accent: Blue #2563EB
        primary: {
          DEFAULT: "#2563EB",
          hover: "#1D4ED8",
          light: "#EFF6FF",
          container: "#EFF6FF",
        },
        "on-primary": "#FFFFFF",
        "on-primary-container": "#1E40AF",

        // Secondary: Navy #101F3C
        secondary: {
          DEFAULT: "#101F3C",
          container: "#F0F4FA",
        },
        "on-secondary": "#FFFFFF",

        // Semantic Alerts
        success: {
          DEFAULT: "#15803D",
          container: "#F0FDF4",
          border: "#BBF7D0",
          text: "#15803D",
        },
        warning: {
          DEFAULT: "#B45309",
          container: "#FFFBEB",
          border: "#FDE68A",
          text: "#B45309",
        },
        error: {
          DEFAULT: "#B91C1C",
          container: "#FEF2F2",
          border: "#FECACA",
          text: "#B91C1C",
        },
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      }
    },
  },
  plugins: [],
}
