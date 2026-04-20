/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'vv-bg': '#F7F2E8',
        'vv-surface': '#F4EEE3',
        'vv-raised': '#EFE7DA',
        'vv-border': '#E2D8C8',
        'vv-border-h': '#D4C7B4',
        'vv-ink': '#6F6457',
        'vv-muted': '#93877A',
        'vv-dim': '#B5AA9B',
        'vv-gold': '#C9A84C',
        'vv-gold-lt': '#D4B84A',
        'vv-gold-dk': '#9A7E38',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
      boxShadow: {
        gold: '0 0 20px rgba(201,168,76,0.15)',
        card: '0 8px 24px rgba(155,133,95,0.08)',
        'card-h': '0 12px 30px rgba(155,133,95,0.12)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.3s ease-out',
      },
    },
  },
  plugins: [],
}
