/**
 * Cifrado francmasón (pigpen): cada letra se dibuja como el trozo de rejilla que la
 * contiene. A–I y J–R usan dos rejillas 3×3; S–V y W–Z, dos aspas. El punto distingue
 * la segunda de cada par.
 */
import { ALPHABET_26 } from '@/lib/alphabet'

export interface Glyph {
  shape: 'grid' | 'cross'
  /** Casilla de la rejilla (0–8) o lado del aspa (arriba, izquierda, derecha, abajo). */
  cell: number
  dot: boolean
}

export function glyphOf(letter: string): Glyph {
  const index = ALPHABET_26.indexOf(letter)
  if (index < 0) throw new Error(`Sin símbolo para ${letter}`)
  if (index < 18) return { shape: 'grid', cell: index % 9, dot: index >= 9 }
  return { shape: 'cross', cell: (index - 18) % 4, dot: index >= 22 }
}

/** Trazo SVG del símbolo en un lienzo de 30×30. */
export function glyphPath({ shape, cell }: Glyph): string {
  if (shape === 'cross') {
    return [
      'M5 7 L15 25 L25 7',
      'M7 5 L25 15 L7 25',
      'M23 5 L5 15 L23 25',
      'M5 23 L15 5 L25 23',
    ][cell]
  }
  const row = Math.floor(cell / 3)
  const column = cell % 3
  return [
    row > 0 && 'M5 5 H25',
    row < 2 && 'M5 25 H25',
    column > 0 && 'M5 5 V25',
    column < 2 && 'M25 5 V25',
  ]
    .filter(Boolean)
    .join(' ')
}

export function dotOf({ shape, cell }: Glyph): [number, number] {
  if (shape === 'grid') return [15, 15]
  const dots: [number, number][] = [
    [15, 11],
    [11, 15],
    [19, 15],
    [15, 19],
  ]
  return dots[cell]
}
