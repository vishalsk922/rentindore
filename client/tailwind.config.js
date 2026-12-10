/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0F5257',
          50: '#EEF8F8',
          100: '#D4EFEF',
          500: '#14B8A6',
          600: '#0F5257',
          700: '#0B3E42',
          800: '#082E31',
        },
        accent: {
          DEFAULT: '#14B8A6',
          light: '#2DD4BF',
          dark: '#0D9488',
        },
        navy: {
          DEFAULT: '#0B2545',
          light: '#13315C',
          dark: '#07182E',
        },
        surface: {
          DEFAULT: '#F4F9F9',
          dark: '#07141A',
          cardDark: '#0D2029',
        },
      },
      fontFamily: {
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(11, 37, 69, 0.08)',
        card: '0 4px 20px -2px rgba(15, 82, 87, 0.07)',
      },
    },
  },
  plugins: [],
};
