import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Subtle green accent = "money/cash" feeling.
        cash: {
          50: "#ecfdf3",
          100: "#d1fadf",
          200: "#a6f4c5",
          400: "#32d583",
          500: "#12b76a",
          600: "#039855",
          700: "#027a48",
        },
      },
      borderRadius: {
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        card: "0 1px 3px rgba(16,24,40,0.06), 0 8px 24px rgba(16,24,40,0.08)",
      },
    },
  },
  plugins: [],
} satisfies Config;
