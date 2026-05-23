import type { ThemeId } from './types'

export interface Theme {
  id: ThemeId
  label: string
  bg: string
  fg: string
  primary: string
  accent: string
  chapter: string
  muted: string
}

export const THEMES: Record<ThemeId, Theme> = {
  INFERNO: {
    id: 'INFERNO',
    label: 'INFERNO',
    bg: '0B0606',
    fg: 'FFFFFF',
    primary: 'E53935',
    accent: 'FF6F00',
    chapter: 'FFD600',
    muted: '78716C',
  },
  ICE: {
    id: 'ICE',
    label: 'ICE',
    bg: '06121F',
    fg: 'FFFFFF',
    primary: '00B0FF',
    accent: '7CF3FF',
    chapter: 'FFFFFF',
    muted: '64748B',
  },
  FOREST: {
    id: 'FOREST',
    label: 'FOREST',
    bg: '0E1A12',
    fg: 'F5F5DC',
    primary: '2C5F2D',
    accent: '97BC62',
    chapter: 'F9E795',
    muted: '78716C',
  },
  AURORA: {
    id: 'AURORA',
    label: 'AURORA',
    bg: '0B0820',
    fg: 'FFFFFF',
    primary: 'C026D3',
    accent: 'FF4FA8',
    chapter: '7DD3FC',
    muted: '64748B',
  },
}

export const THEME_LIST: Theme[] = Object.values(THEMES)
