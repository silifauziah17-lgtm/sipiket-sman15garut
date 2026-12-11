import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#1B3152', 600: '#294766', 700: '#162843', 800: '#112036' },
        soft: { DEFAULT: '#B9D0E5', light: '#EDF4FA' },
        page: '#F6F8FB',
        ink: { DEFAULT: '#263548', muted: '#7A8796' },
        line: '#E2E8F0',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(27,49,82,0.04), 0 4px 16px rgba(27,49,82,0.06)',
        lift: '0 8px 30px rgba(27,49,82,0.10)',
      },
      borderRadius: { xl2: '1.25rem' },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
      },
      animation: {
        'fade-up': 'fade-up .35s ease-out both',
        'fade-in': 'fade-in .25s ease-out both',
      },
    },
  },
  plugins: [],
} satisfies Config;
