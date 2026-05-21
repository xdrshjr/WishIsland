import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          900: "#1F2937",
          700: "#374151",
          500: "#6B7280",
          300: "#D1D5DB",
        },
        paper: {
          50: "#FBFAF7",
          100: "#F4F1EA",
          200: "#EAE4D6",
        },
        mint: {
          300: "#BFE3D4",
          500: "#7BC4A4",
          700: "#3F8E72",
        },
        apricot: {
          300: "#FCD9B7",
          500: "#F5B27D",
          700: "#C77E48",
        },
        sky: {
          300: "#CCE3F2",
          500: "#7FB4DA",
        },
      },
      fontFamily: {
        sans: ['Inter', '"PingFang SC"', "system-ui", "sans-serif"],
        display: ['Fraunces', '"Source Han Serif"', "serif"],
        brand: ['Pacifico', "cursive"],
      },
      borderRadius: {
        xl: "20px",
        "2xl": "28px",
      },
      boxShadow: {
        card: "0 6px 24px -8px rgba(31,41,55,0.12)",
        hover: "0 12px 36px -10px rgba(31,41,55,0.18)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
