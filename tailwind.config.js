/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Noto Kufi Arabic",
          "Tajawal",
          "Cairo",
          "Segoe UI",
          "Tahoma",
          "Arial",
          "sans-serif",
        ],
      },
      colors: {
        primary: { DEFAULT: "#2563eb", dark: "#1d4ed8", light: "#60a5fa" },
        secondary: { DEFAULT: "#06b6d4" },
        accent: { DEFAULT: "#10b981" },
        muted: { DEFAULT: "#f8fafc", foreground: "#64748b" },
        border: { DEFAULT: "#e2e8f0" },
      },
    },
  },
  plugins: [],
};
