import type { Theme } from '@/lib/enigma/store'

export interface ScenePalette {
  ink: string
  faint: string
  face: string
  faceOpacity: number
  label: string
  lampOff: string
  keyCap: string
  cable: string
}

export const PALETTES: Record<Theme, ScenePalette> = {
  light: {
    ink: '#27455c',
    faint: '#7d97ab',
    face: '#a9c2d6',
    faceOpacity: 0.12,
    label: '#27455c',
    lampOff: '#cbd5e1',
    keyCap: '#1f2f3d',
    cable: '#1f2933',
  },
  dark: {
    ink: '#9cc4e4',
    faint: '#5d7d96',
    face: '#6f9cc4',
    faceOpacity: 0.09,
    label: '#cfe6f7',
    lampOff: '#334155',
    keyCap: '#cbd5e1',
    cable: '#94a3b8',
  },
}
