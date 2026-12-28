/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef4fb',
          100: '#d7e5f5',
          200: '#b3cce9',
          300: '#81aad9',
          400: '#4f83c4',
          500: '#2d63a8',
          600: '#1f4d8c',
          700: '#163c70',
          800: '#102e57',
          900: '#0b2545',
          950: '#07172d',
        },
        skyaccent: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Lora', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(11, 37, 69, 0.06), 0 1px 2px rgba(11, 37, 69, 0.04)',
        'card-hover': '0 10px 25px -5px rgba(11, 37, 69, 0.10), 0 8px 10px -6px rgba(11, 37, 69, 0.05)',
      },
    },
  },
  plugins: [],
};
