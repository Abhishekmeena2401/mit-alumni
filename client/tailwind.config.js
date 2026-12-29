/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // 60% Primary — Trust Navy (#2C3E50)
        navy: {
          50: '#f3f5f7',
          100: '#e4e9ee',
          200: '#cbd5df',
          300: '#a5b5c5',
          400: '#768ca2',
          500: '#536a82',
          600: '#405469',
          700: '#35485b',
          800: '#2C3E50',
          900: '#223140',
          950: '#182430',
        },
        // 30% Secondary — FinTech Teal (#009688)
        tealbrand: {
          50: '#e8f7f5',
          100: '#c7ece8',
          200: '#92dad2',
          300: '#56c2b8',
          400: '#24aba0',
          500: '#009688',
          600: '#008074',
          700: '#00675d',
          800: '#00514a',
          900: '#003e39',
        },
        // Keep skyaccent mapped to FinTech Teal so existing components stay harmonious
        skyaccent: {
          50: '#e8f7f5',
          100: '#c7ece8',
          200: '#92dad2',
          300: '#56c2b8',
          400: '#24aba0',
          500: '#009688',
          600: '#008074',
          700: '#00675d',
        },
        // 10% Accent — Blaze Orange (#FF6600)
        blaze: {
          50: '#fff4ec',
          100: '#ffe4cf',
          200: '#ffc79d',
          300: '#ffa25f',
          400: '#ff8029',
          500: '#FF6600',
          600: '#e65c00',
          700: '#bf4c00',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Source Sans 3', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Rubik', 'Inter', 'system-ui', 'sans-serif'],
        secondary: ['Source Sans 3', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['Source Sans 3', 'Inter', 'system-ui', 'sans-serif'],
        cursive: ['"Dancing Script"', 'cursive'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(44, 62, 80, 0.06), 0 1px 3px rgba(44, 62, 80, 0.04)',
        'card-hover': '0 14px 30px -8px rgba(44, 62, 80, 0.14), 0 4px 10px -4px rgba(0, 150, 136, 0.12)',
        brand: '0 6px 22px -6px rgba(44, 62, 80, 0.16)',
      },
    },
  },
  plugins: [],
};
