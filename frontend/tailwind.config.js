/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        agro: {
          50: "#F2F9F4",
          100: "#E1F2E6",
          200: "#C3E5CD",
          500: "#228B4E",
          600: "#1B7440",
          700: "#165C33",
          800: "#15422B",
          900: "#0E2D1D",
        },
      },
    },
  },
  plugins: [],
};
