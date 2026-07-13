import type { Config } from 'tailwindcss'
import { tokens } from './src/shared/tokens'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: tokens.navy,
        gold: tokens.gold,
        goldLt: tokens.goldLt,
        accent: tokens.accent,
        bg: tokens.bg,
        dark: tokens.dark,
        mid: tokens.mid,
      },
      fontFamily: {
        display: ['Syne', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
