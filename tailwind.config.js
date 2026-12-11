/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: '#171717',
        graphite: '#222423',
        aurora: '#39C95A',
        crimson: '#A31C1B',
        offwhite: '#F5F5F5',
        muted: '#A0A0A0'
      },
      fontFamily: {
        display: ['Manrope', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['DM Sans', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      maxWidth: {
        platform: '1440px'
      }
    }
  },
  plugins: []
};
