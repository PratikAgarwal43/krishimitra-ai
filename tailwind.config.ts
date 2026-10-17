import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: "#173F2A",
          dark: "#0F2B1C",
          light: "#215338",
        },
        agri: {
          green: "#2F7D46",
          leaf: "#78B96A",
          light: "#EAF5E8",
          dark: "#173F2A",
          cream: "#F7F5EC",
          earth: "#A8764F",
          darkText: "#202B24",
          muted: "#68746B",
        },
        primary: {
          DEFAULT: "#2F7D46",
          hover: "#256637",
          forest: "#173F2A",
        },
        secondary: {
          DEFAULT: "#78B96A",
          light: "#EAF5E8",
        },
        earth: {
          DEFAULT: "#A8764F",
          light: "#C59670",
        },
        cream: {
          DEFAULT: "#F7F5EC",
          card: "#FFFFFF",
          border: "#E7E4D8",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        premium: "0 10px 30px -10px rgba(23, 63, 42, 0.08), 0 4px 6px -2px rgba(23, 63, 42, 0.04)",
        card: "0 4px 20px -2px rgba(23, 63, 42, 0.06)",
        hover: "0 20px 35px -10px rgba(23, 63, 42, 0.12)",
      },
    },
  },
  plugins: [],
};
export default config;
