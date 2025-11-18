/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'lumi-primary': '#6366f1',
        'lumi-secondary': '#8b5cf6',
        'lumi-accent': '#ec4899',
        'lumi-lead': '#3b82f6',
        'lumi-care': '#10b981',
        'lumi-shop': '#f59e0b',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
