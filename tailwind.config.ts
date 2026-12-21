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
        pop:              '#C88A84',
        forest:           '#111713',
        'forest-mid':     '#151C17',
        'forest-light':   '#202A22',
        sage:             '#28332B',
        'sage-light':     '#8E968C',
        accent:           '#C88A84',
        cream:            '#ECEAE4',
        mist:             '#8E968C',
        muted:            '#8E968C',
        dim:              '#626A61',
        border:           '#28332B',
        'border-light':   '#3A463C',
        card:             'rgba(17,23,19,0.75)',
        'card-dark':      'rgba(13,17,14,0.82)',
        'card-dark-full': '#0D110E',
        danger:           '#FF6B6B',
      },
      fontFamily: {
        display: ['Bebas Neue', 'sans-serif'],
        sans:    ['DM Sans', 'sans-serif'],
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
        '3xl': '24px',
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
