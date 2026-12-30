import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        charcoal: {
          950: '#0b0c10',
          900: '#11131a',
          800: '#181b25',
          700: '#232736',
          600: '#2f3548',
        },
        accent: {
          500: '#7c3aed',
          400: '#8b5cf6',
          300: '#a78bfa',
        },
      },
    },
  },
  plugins: [],
};

export default config;
