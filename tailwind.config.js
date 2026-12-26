/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/app/**/*.{js,jsx}',
    './src/components/**/*.{js,jsx}',
    './src/data/**/*.{js,jsx}',
    './src/lib/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: '#F7F4EE',
        ivory: '#FAF8F4',
        sand: '#E5DFD5',
        charcoal: '#141414',
        gold: '#B89B5E',
        'gold-muted': '#A68B4E',
        'dark-bg': '#0E0E0E',
        'dark-surface': '#161616',
        'dark-elevated': '#1E1E1E',
        'dark-border': '#2A2825',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
