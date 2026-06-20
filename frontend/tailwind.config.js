/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563EB',
          dark: '#1D4ED8',
          light: '#DBEAFE',
        },
        secondary: {
          DEFAULT: '#60A5FA',
          dark: '#3B82F6',
          light: '#EFF6FF',
        },
        success: {
          DEFAULT: '#22C55E',
          dark: '#15803D',
          light: '#DCFCE7',
        },
        warning: {
          DEFAULT: '#F59E0B',
          dark: '#B45309',
          light: '#FEF3C7',
        },
        danger: {
          DEFAULT: '#EF4444',
          dark: '#B91C1C',
          light: '#FEE2E2',
        },
        background: '#FFFFFF',
        card: '#F8FAFC',
        textMain: '#0F172A',
        borderColor: '#E2E8F0',
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
