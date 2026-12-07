import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ninaivu: {
          warm: '#F8F4EA',
          cream: '#F0E9DA',
          white: '#FFFFFF',
          navy: '#1C2433',
          terracotta: '#A54520',
          teal: '#14545D',
          gold: '#D49B2A',
          blue: '#D8E5F5',
          green: '#D6EBDD',
          amber: '#F7E3AC',
          coral: '#F4D1C5',
          lavender: '#E8DCEE',
          border: '#D6CFC2',
        },
      },
      fontFamily: {
        sans: ['"Inter"', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
        tamil: ['"Noto Sans Tamil"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      minHeight: {
        touch: '48px',
      },
      minWidth: {
        touch: '48px',
      },
    },
  },
  plugins: [],
};

export default config;
