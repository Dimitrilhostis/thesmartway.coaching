import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        pop:              'rgb(var(--color-accent) / <alpha-value>)',
        forest:           'rgb(var(--color-forest) / <alpha-value>)',
        'forest-mid':     'rgb(var(--color-forest-mid) / <alpha-value>)',
        'forest-light':   'rgb(var(--color-forest-light) / <alpha-value>)',
        sage:             'rgb(var(--color-border) / <alpha-value>)',
        'sage-light':     'rgb(var(--color-secondary) / <alpha-value>)',
        accent:           'rgb(var(--color-accent) / <alpha-value>)',
        cta:              'rgb(var(--color-cta) / <alpha-value>)',
        'cta-hover':      'rgb(var(--color-cta-hover) / <alpha-value>)',
        'cta-active':     'rgb(var(--color-cta-active) / <alpha-value>)',
        cream:            'rgb(var(--color-cream) / <alpha-value>)',
        mist:             'rgb(var(--color-secondary) / <alpha-value>)',
        muted:            'rgb(var(--color-secondary) / <alpha-value>)',
        dim:              'rgb(var(--color-secondary) / <alpha-value>)',
        border:           'rgb(var(--color-border) / <alpha-value>)',
        'border-light':   'rgb(var(--color-border) / <alpha-value>)',
        card:             'rgb(var(--color-surface) / <alpha-value>)',
        surface:          'rgb(var(--color-surface) / <alpha-value>)',
        'card-dark':      'rgb(var(--color-forest) / <alpha-value>)',
        'card-dark-full': 'rgb(var(--color-forest) / <alpha-value>)',
        danger:           'rgb(var(--color-danger) / <alpha-value>)',
        lime:             'rgb(var(--color-lime) / <alpha-value>)',
        amber: {
          400: 'rgb(var(--color-lime) / <alpha-value>)',
          500: 'rgb(var(--color-lime) / <alpha-value>)',
        },
        red: {
          400: 'rgb(var(--color-danger) / <alpha-value>)',
          500: 'rgb(var(--color-danger) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        sans:    ['Inter', 'sans-serif'],
      },
      backdropBlur: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '12px',
        xl: '12px',
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '18px',
      },
      boxShadow: {
        glass:      '0 8px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.05)',
        'glass-sm': '0 4px 20px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.04)',
      },
    },
  },
  plugins: [],
}

export default config
