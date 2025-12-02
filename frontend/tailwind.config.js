/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', 
  theme: {
    extend: {
      colors: {
        // Updated Dark Mode Colors (Pitch Black & Deep Gray)
        darkBg: "#000000",          // Pure Black
        darkCard: "#0a0a0a",        // Slightly off-black for cards
        darkBorder: "#262626",      // Subtle border
        
        // Keep Light Mode Colors
        lightBg: "#f8fafc",
        lightCard: "rgba(255, 255, 255, 0.7)",
      },
      animation: {
        'blob': 'blob 7s infinite',
      },
      keyframes: {
        blob: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        }
      }
    },
  },
  plugins: [],
}