/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#FF385C',
          dark: '#E00B41',
          light: '#FFF8F6'
        },
        admin: {
          sidebar: '#0F172A',
          hover: '#1E293B',
          border: '#334155',
          card: '#FFFFFF',
          bg: '#F8FAFC'
        }
      },
      fontFamily: {
        sans: [
          'Circular',
          '-apple-system',
          'BlinkMacSystemFont',
          'Roboto',
          'Helvetica Neue',
          'sans-serif'
        ]
      }
    },
  },
  plugins: [],
};
