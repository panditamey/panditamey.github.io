/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}", "./scripts/blog.js"],
  theme: {
    extend: {
      // Taken from the black-and-yellow garden spider and the leaves it lives in.
      colors: {
        ink: "#14130f",
        orb: "#ffc51f",
        leaf: "#1d5a40",
        paper: "#ffffff",
      },
      fontFamily: {
        sans: ["Archivo", "system-ui", "sans-serif"],
        display: ['"Bowlby One"', "Archivo", "sans-serif"],
      },
    },
  },
  plugins: [],
};
