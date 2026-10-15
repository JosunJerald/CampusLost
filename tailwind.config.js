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
        // SaaS Dark Theme Colors
        "background": "#0B1020",
        "on-background": "#F5F7FF",
        "surface": "#0B1020",
        "surface-container-lowest": "#151D32", // elevated panels
        "surface-container-low": "#1B2540",    // secondary surfaces
        "surface-container": "#1B2540",
        "surface-container-high": "#222D4D",
        "surface-container-highest": "#29365C",
        "surface-bright": "#1F2B49",
        "surface-dim": "#0B1020",
        "surface-variant": "#1B2540",
        "inverse-surface": "#F5F7FF",
        "inverse-on-surface": "#0B1020",

        // Primary Accent: Vibrant Violet
        "primary": "#8B5CF6",
        "primary-container": "#7C3AED",
        "on-primary": "#FFFFFF",
        "on-primary-container": "#EDE9FE",
        "primary-fixed": "#4C1D95",
        "primary-fixed-dim": "#2E1065",
        "on-primary-fixed": "#EDE9FE",
        "on-primary-fixed-variant": "#DDD6FE",
        "inverse-primary": "#A78BFA",
        "surface-tint": "#8B5CF6",

        // Secondary Accent: Cyan
        "secondary": "#22D3EE",
        "secondary-container": "#0E7490",
        "on-secondary": "#0B1020",
        "on-secondary-container": "#CFFAFE",
        "secondary-fixed": "#164E63",
        "secondary-fixed-dim": "#083344",
        "on-secondary-fixed": "#CFFAFE",
        "on-secondary-fixed-variant": "#A5F3FC",

        // Tertiary: Cyan / Sky variant
        "tertiary": "#06B6D4",
        "tertiary-container": "#155E75",
        "on-tertiary": "#0B1020",
        "on-tertiary-container": "#E0F2FE",
        "tertiary-fixed": "#155E75",
        "tertiary-fixed-dim": "#083344",
        "on-tertiary-fixed": "#CFFAFE",
        "on-tertiary-fixed-variant": "#A5F3FC",

        // Text & Borders
        "on-surface": "#F5F7FF",         // primary text
        "on-surface-variant": "#A7B2CE", // secondary text
        "outline": "#627299",            // tertiary / muted text
        "outline-variant": "#29324C",    // subtle borders

        // Semantic Alerts
        "error": "#F87171",
        "error-container": "#450A0A",
        "on-error": "#FFFFFF",
        "on-error-container": "#FECACA",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      }
    },
  },
  plugins: [],
}
