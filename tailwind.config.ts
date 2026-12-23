import type { Config } from 'tailwindcss'
export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        brand: { 50: '#eef7ff', 100: '#d9ecff', 500: '#1f7ae0', 600: '#1663ba', 700: '#124f94' },
      },
    },
  },
  plugins: [],
} satisfies Config
