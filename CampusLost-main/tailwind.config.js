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
        // Apple Palette Tokens
        graphite: {
          DEFAULT: "#1D1D1F",
          50: "#F5F5F7",
          100: "#E5E5EA",
          200: "#D1D1D6",
          300: "#C7C7CC",
          400: "#AEAEB2",
          500: "#8E8E93",
          600: "#636366",
          700: "#48484A",
          800: "#2C2C2E",
          900: "#1D1D1F",
          950: "#151516",
        },
        sage: {
          DEFAULT: "#2D5A43",
          hover: "#234634",
          subtle: "#EAF2ED",
          border: "#D1E2D7",
          text: "#204633",
          50: "#F4F8F5",
          100: "#EAF2ED",
          200: "#D2E4D8",
          300: "#ADCDB8",
          400: "#6A9B7D",
          500: "#3D6F52",
          600: "#2D5A43",
          700: "#234634",
          800: "#1A3527",
          900: "#12251C",
        },
        ivory: {
          DEFAULT: "#FBFBFD",
          canvas: "#FBFBFD",
          surface: "#FFFFFF",
          subtle: "#F5F5F7",
          border: "rgba(0, 0, 0, 0.06)",
        },
        "apple-gray": {
          DEFAULT: "#86868B",
          light: "#F5F5F7",
          border: "#E5E5EA",
          dark: "#6E6E73",
        },

        // Base canvas & surfaces
        background: "#FBFBFD",
        surface: "#FFFFFF",
        "surface-container": "#FFFFFF",
        "surface-container-low": "#F5F5F7",
        "surface-container-high": "#E5E5EA",
        "on-background": "#1D1D1F",
        "on-surface": "#1D1D1F",
        "on-surface-variant": "#6E6E73",
        outline: "#D1D1D6",
        "outline-variant": "rgba(0, 0, 0, 0.08)",

        // Restrained Primary Accent
        primary: {
          DEFAULT: "#2D5A43",
          hover: "#234634",
          light: "#EAF2ED",
          container: "#EAF2ED",
        },
        "on-primary": "#FFFFFF",
        "on-primary-container": "#204633",

        // Secondary: Apple graphite
        secondary: {
          DEFAULT: "#1D1D1F",
          container: "#F5F5F7",
        },
        "on-secondary": "#FFFFFF",

        // Semantic Alerts (refined Apple-toned status colors)
        success: {
          DEFAULT: "#2D5A43",
          container: "#EAF2ED",
          border: "#D1E2D7",
          text: "#204633",
        },
        warning: {
          DEFAULT: "#965E00",
          container: "#FAF2E4",
          border: "#EFE0BE",
          text: "#7D4E00",
        },
        error: {
          DEFAULT: "#A82828",
          container: "#FDF0F0",
          border: "#F9D4D4",
          text: "#8E2020",
        },
        // Retained for legacy components
        navy: {
          DEFAULT: "#1D1D1F",
          50: "#F5F5F7",
          100: "#E5E5EA",
          200: "#D1D1D6",
          700: "#2C2C2E",
          800: "#1D1D1F",
          900: "#151516",
          950: "#0D0D0E",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"SF Pro Text"',
          '"SF Pro Display"',
          '"SF Pro"',
          '"Inter"',
          '"Helvetica Neue"',
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        "apple-xs": "0 1px 2px rgba(0, 0, 0, 0.04)",
        "apple-card": "0 1px 3px rgba(0, 0, 0, 0.03), 0 2px 8px rgba(0, 0, 0, 0.02)",
        "apple-hover": "0 4px 16px rgba(0, 0, 0, 0.05), 0 1px 3px rgba(0, 0, 0, 0.04)",
        "apple-float": "0 16px 40px -8px rgba(0, 0, 0, 0.1), 0 4px 12px rgba(0, 0, 0, 0.03)",
      },
      borderRadius: {
        "apple-sm": "8px",
        "apple-md": "12px",
        "apple-lg": "16px",
        "apple-xl": "20px",
        "apple-2xl": "24px",
      },
    },
  },
  plugins: [],
}
