/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF8F5',
        charcoal: '#112217',
        'brand-green': {
          DEFAULT: '#144A29',
          dark: '#0D381E',
          light: '#1E6B3C',
          surface: '#EAF4EE',
          tint: '#F2F8F4'
        },
        'brand-orange': {
          DEFAULT: '#E8590C',
          dark: '#C2410C',
          light: '#FB923C',
          surface: '#FFF3EB'
        },
        orange: {
          DEFAULT: '#E8590C',
          dark: '#C2410C',
          light: '#FFF3EB'
        },
        green: {
          DEFAULT: '#144A29',
          dark: '#0D381E',
          light: '#EAF4EE'
        }
      }
    },
  },
  plugins: [],
}
