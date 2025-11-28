/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'nexo-primary': '#6366f1',
        'nexo-secondary': '#8b5cf6',
        'nexo-dark': '#0f172a',
        'nexo-gray': '#1e293b',
      },
    },
  },
  plugins: [],
}
