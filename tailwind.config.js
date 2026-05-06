/** @type {import('tailwindcss').Config} */
const plugin = require('tailwindcss/plugin');

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fffdf0',
          100: '#fef9c3',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        }
      },
      animation: {
        'welcome-logo': 'welcome-logo 1.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'welcome-text': 'welcome-text 1.5s ease-out 0.8s forwards',
      },
      keyframes: {
        'welcome-logo': {
          '0%': { transform: 'scale(0) rotate(-45deg)', opacity: '0' },
          '100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
        },
        'welcome-text': {
          '0%': { transform: 'translateY(20px)', opacity: '0', filter: 'blur(10px)' },
          '100%': { transform: 'translateY(0)', opacity: '1', filter: 'blur(0)' },
        }
      }
    },
  },
  plugins: [
    require("tailwindcss-animate"), // 🚀 Mesin Animasi Sultan (Fade, Slide, Zoom)
    
    // 🚀 INJEKSI PENGHILANG SCROLLBAR & SCROLLBAR MEWAH
    plugin(function ({ addUtilities }) {
      addUtilities({
        '.scrollbar-hide': {
          /* IE and Edge */
          '-ms-overflow-style': 'none',
          /* Firefox */
          'scrollbar-width': 'none',
          /* Safari and Chrome */
          '&::-webkit-scrollbar': {
            display: 'none'
          }
        },
        '.custom-scrollbar': {
          '&::-webkit-scrollbar': { width: '4px' },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': { background: '#27272a', borderRadius: '10px' }, // zinc-800
          '&::-webkit-scrollbar-thumb:hover': { background: '#f59e0b' }, // amber-500
        }
      })
    })
  ],
}
