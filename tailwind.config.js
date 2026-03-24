/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        dap: {
          primary: "#1B4F72",
          secondary: "#2E86C1",
          accent: "#27AE60",
          conseil: "#2E86C1",
          vie: "#E67E22",
          decryptage: "#8E44AD",
          bg: "#F8F9F9",
          text: "#2C3E50",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
