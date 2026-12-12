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
          light: '#FF5A5F',
        },
        secondary: {
          DEFAULT: '#008489',
          light: '#00A699',
        },
        airbnb: {
          dark: '#222222',
          medium: '#484848',
          light: '#717171',
          border: '#DDDDDD',
          hover: '#F7F7F7',
          surface: '#F7F7F7',
        }
      },
      fontFamily: {
        sans: [
          'Circular',
          '-apple-system',
          'BlinkMacSystemFont',
          'Roboto',
          'Helvetica Neue',
          'sans-serif',
        ],
      },
      boxShadow: {
        'airbnb': '0 1px 2px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.05)',
        'airbnb-hover': '0 2px 4px rgba(0,0,0,0.18)',
        'airbnb-card': '0 6px 16px rgba(0,0,0,0.12)',
        'search-bar': '0 3px 12px 0 rgba(0,0,0,0.1), 0 1px 2px 0 rgba(0,0,0,0.08)',
      }
    },
  },
  plugins: [],
}
