/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#1A1A1A",
        secondary: "#666666",
        tertiary: "#8A8A8A",
        neutral: "#FFFFFF",
        surface: "#EEEEEE",
        border: "rgba(181, 181, 181, 0.3)",
      },
      fontFamily: {
        display: ["Playfair Display", "serif"],
        body: ["Fira Sans", "Arial", "sans-serif"],
      },
      spacing: {
        "3xs": "4px",
        "2xs": "8px",
        xs: "12px",
        sm: "16px",
        md: "24px",
        lg: "32px",
        xl: "48px",
        "2xl": "64px",
      },
      borderRadius: {
        none: "0px",
        sm: "4px",
        full: "9999px",
      },
    },
  },
  plugins: [],
};
