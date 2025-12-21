/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  // QUAN TRỌNG: Dòng này giúp Tailwind nhận diện class 'dark'
  darkMode: "class",
  theme: {
    extend: {},
  },
  plugins: [],
};
