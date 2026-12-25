/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'jiji-green': '#00A651',
        'jiji-green-dark': '#008641',
        'jiji-green-light': '#E8F5E9',
        'jiji-orange': '#FF8A00',
        'jiji-orange-hover': '#E67A00',
      }
    },
  },
  plugins: [],
}
