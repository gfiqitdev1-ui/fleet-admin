import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50:  '#f0f4ff',
          100: '#dce7ff',
          200: '#b9cfff',
          300: '#84a8ff',
          400: '#4d7aff',
          500: '#2550f5',
          600: '#1a3fe2',
          700: '#1530b8',
          800: '#162b95',
          900: '#172876',
          950: '#111944',
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
