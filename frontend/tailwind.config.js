/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      borderRadius: {
        '2xl': '16px',
        '3xl': '20px',
        '4xl': '28px',
      },
      colors: {
        // EduMark Golden Amber — primary accent
        primary: {
          50:  '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',   // core amber/gold
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
          950: '#451a03',
        },
        // EduMark Navy — background / surface colours
        navy: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#1e3a7a',   // mid navy
          600: '#163068',
          700: '#0e2456',
          800: '#0b1d45',   // deep navy bg
          900: '#081535',
          950: '#040d20',
        },
        dark: {
          bg:      '#0b1d45',
          surface: '#0e2456',
          card:    '#163068',
          border:  'rgba(255, 255, 255, 0.08)',
          text:    '#f1f5f9',
          muted:   '#94a3b8'
        },
        light: {
          bg:      '#f8fafc',
          surface: '#ffffff',
          card:    '#f1f5f9',
          border:  'rgba(0, 0, 0, 0.08)',
          text:    '#0b1d45',
          muted:   '#475569'
        }
      },
      boxShadow: {
        'glass':         '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glass-light':   '0 8px 32px 0 rgba(11, 29, 69, 0.12)',
        'glow-primary':  '0 0 30px -5px rgba(245, 158, 11, 0.45)',
        'glow-navy':     '0 0 30px -5px rgba(14, 36, 86, 0.6)',
        'glow-amber':    '0 0 20px -5px rgba(251, 191, 36, 0.5)',
        'card-navy':     '0 4px 24px 0 rgba(11, 29, 69, 0.25)',
      },
      animation: {
        'float':        'float 4s ease-in-out infinite',
        'pulse-slow':   'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'gradient-x':   'gradient-x 15s ease infinite',
        'shimmer':      'shimmer 2.5s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
        'gradient-x': {
          '0%, 100%': { 'background-size': '200% 200%', 'background-position': 'left center' },
          '50%':      { 'background-size': '200% 200%', 'background-position': 'right center' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      fontFamily: {
        sans:    ['Inter', 'Plus Jakarta Sans', 'sans-serif'],
        display: ['Outfit', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
