export const tokens = {
  navy: '#1F3A5F',
  gold: '#C9962C',
  goldLt: '#F0D080',
  accent: '#2E75B6',
  bg: '#F7F9FC',
  dark: '#0F1C2E',
  mid: '#4A5568',
} as const

export type TokenName = keyof typeof tokens
