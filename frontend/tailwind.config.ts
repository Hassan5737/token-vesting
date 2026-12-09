import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        base: {
          950: '#141210',
          900: '#1A1815',
          800: '#24211D',
          700: '#332F29',
          600: '#4A453D',
        },
        ink: {
          100: '#F3EEE8',
          200: '#D9D2C8',
          300: '#B8AEA0',
          400: '#8F877B',
        },
        ember: {
          300: '#F2C38A',
          400: '#E8A86A',
          500: '#D8895A',
          600: '#C46A4A',
        },
        rose: {
          400: '#D89A8C',
        },
        slate: {
          400: '#8A8F96',
          500: '#6E747C',
        },
        moss: {
          400: '#8FA887',
        },
        danger: {
          400: '#D07A72',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        panel: '0 1px 0 rgba(243,238,232,0.06), 0 12px 40px rgba(0,0,0,0.28)',
      },
      backgroundImage: {
        grain:
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
} satisfies Config;
