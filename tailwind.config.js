/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'spotify-green': '#1ed760',
        'spotify-green-hover': '#1db954',
        'spotify-dark': '#121212',
        'spotify-surface': '#181818',
        'spotify-hover': '#1f1f1f',
        'spotify-card': '#252525',
        'spotify-border': '#4d4d4d',
        'spotify-silver': '#b3b3b3',
        'spotify-near-white': '#cbcbcb',
      },
      fontFamily: {
        'spotify': ['Inter', 'Helvetica Neue', 'Helvetica', 'Arial', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse-slow 3s infinite ease-in-out',
        'album-spin': 'album-spin 20s linear infinite',
      },
    },
  },
  plugins: [],
}
