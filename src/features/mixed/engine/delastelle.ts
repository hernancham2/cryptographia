/**
 * Bífido y trífido de Delastelle: cada letra se parte en coordenadas, se mezclan las de
 * todo un bloque y se vuelven a juntar en letras.
 */
import type { Direction } from '@/lib/alphabet'
import { normalize } from '@/lib/alphabet'

/** 2: cuadrado 5×5 (bífido). 3: cubo 3×3×3 (trífido). */
export type Dimension = 2 | 3

const BASE = { 2: 'ABCDEFGHIKLMNOPQRSTUVWXYZ', 3: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ+' }
const SIDE = { 2: 5, 3: 3 }

export function alphabetFor(keyword: string, dimension: Dimension) {
  const base = BASE[dimension]
  const clean = normalize(keyword)
  const key = dimension === 2 ? clean.replace(/J/g, 'I') : clean
  return [...new Set(Array.from(key + base).filter((c) => base.includes(c)))].join('')
}

/** Coordenadas desde 1: fila y columna, o capa, fila y columna. */
export function coordinates(letter: string, alphabet: string, dimension: Dimension) {
  const side = SIDE[dimension]
  let index = alphabet.indexOf(letter)
  const result: number[] = []
  for (let i = 0; i < dimension; i++) {
    result.unshift((index % side) + 1)
    index = Math.floor(index / side)
  }
  return result
}

const letterAt = (coords: number[], alphabet: string, dimension: Dimension) =>
  alphabet[coords.reduce((index, c) => index * SIDE[dimension] + c - 1, 0)]

export interface Block {
  input: string
  output: string
  /** Coordenadas de cada letra de entrada. */
  source: number[][]
  /** Todas las coordenadas del bloque en el orden en que se reagrupan. */
  sequence: number[]
}

export function delastelle(
  text: string,
  { keyword, period }: { keyword: string; period: number },
  dimension: Dimension,
  direction: Direction,
) {
  const alphabet = alphabetFor(keyword, dimension)
  const raw = normalize(text)
  const letters = Array.from(dimension === 2 ? raw.replace(/J/g, 'I') : raw).filter((c) =>
    alphabet.includes(c),
  )
  const steps: Block[] = []
  for (let at = 0; at < letters.length; at += period) {
    const block = letters.slice(at, at + period)
    const source = block.map((c) => coordinates(c, alphabet, dimension))
    // Cifrar: se leen por filas (todas las primeras, luego las segundas…).
    const sequence =
      direction === 'encrypt'
        ? Array.from({ length: dimension }, (_, row) => source.map((c) => c[row])).flat()
        : source.flat()
    const output = block
      .map((_, i) => {
        const coords = Array.from({ length: dimension }, (_c, d) =>
          direction === 'encrypt'
            ? sequence[i * dimension + d]
            : sequence[d * block.length + i],
        )
        return letterAt(coords, alphabet, dimension)
      })
      .join('')
    steps.push({ input: block.join(''), output, source, sequence })
  }
  return { alphabet, steps, output: steps.map((s) => s.output).join('') }
}
