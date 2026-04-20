/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // ── Core Backgrounds ─────────────────────────────────
        'bg-primary':   '#FAF9F6',   // Off-white — main page body
        'bg-secondary': '#FFFFFF',   // Pure white — cards & surfaces
        'bg-elevated':  '#F5F5F3',   // Slightly lifted — inputs, inner cells
        'bg-sidebar':   '#F2F1EE',   // Sidebar — warm light grey

        // ── Typography ───────────────────────────────────────
        'text-primary':   '#2C2C2C',  // Charcoal — high-readability
        'text-secondary': '#4A4A4A',  // Secondary charcoal
        'text-muted':     '#6B6B6B',  // Muted — labels, captions
        'text-dim':       '#9B9B9B',  // Dim — timestamps, tertiary

        // ── Borders ──────────────────────────────────────────
        'border-light':  '#D3D3D3',
        'border-medium': '#BEBEBE',

        // ── Primary Accent: Metallic Gold ────────────────────
        'accent':       '#C9A84C',   // Metallic Gold — buttons, stars, active
        'accent-hover': '#B89640',   // Deep Gold — hover state

        // ── VV design-token aliases (used across page files) ─
        'vv-gold':     '#C9A84C',
        'vv-gold-lt':  '#D4B86A',
        'vv-ink':      '#2C2C2C',
        'vv-muted':    '#6B6B6B',
        'vv-dim':      '#9B9B9B',
        'vv-raised':   '#F5F5F3',
        'vv-surface':  '#FFFFFF',
        'vv-border':   '#D3D3D3',
        'vv-border-h': '#BEBEBE',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        // Luxury shadow scale — no harsh blacks
        'subtle':   '0 2px 10px rgba(0,0,0,0.02)',
        'soft':     '0 10px 30px rgba(0,0,0,0.05)',
        'medium':   '0 6px 24px rgba(0,0,0,0.08)',
        'card':     '0 2px 10px rgba(0,0,0,0.02)',
        // Gold glow — primary action & active states
        'gold':     '0 4px 15px rgba(201, 168, 76, 0.30)',
        'gold-lg':  '0 8px 25px rgba(201, 168, 76, 0.25)',
      },
      keyframes: {
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition:  '200% center' },
        },
        slideDown: {
          '0%':   { opacity: '0', transform: 'translateY(-14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up':    'fadeUp 0.45s cubic-bezier(0.4, 0, 0.2, 1) both',
        'fade-in':    'fadeIn 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        'shimmer':    'shimmer 1.8s linear infinite',
        'slide-down': 'slideDown 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
}
