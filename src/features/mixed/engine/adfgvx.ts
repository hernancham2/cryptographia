/** ADFGVX: cuadrado de Polibio 6×6 y, después, transposición columnar. */
import type { Direction } from '@/lib/alphabet'
import { normalize } from '@/lib/alphabet'
import { columnar, keyColumns } from '@/lib/columnar'
import type { Layout } from '@/lib/columnar'
import { buildSquare } from '@/lib/keysquare'

export const LABELS = 'ADFGVX'

export interface Fraction {
  letter: string
  pair: string
}

export function adfgvx(
  text: string,
  squareKey: string,
  columnKey: string,
  direction: Direction,
) {
  const square = buildSquare(squareKey, 6)
  const empty = {
    square,
    output: '',
    fractions: [] as Fraction[],
    table: null as (Layout & { input: string[] }) | null,
  }
  if (keyColumns(columnKey).columns.length === 0) return empty

  const fraction = (letter: string): Fraction => {
    const at = square.indexOf(letter)
    return { letter, pair: LABELS[Math.floor(at / 6)] + LABELS[at % 6] }
  }

  if (direction === 'encrypt') {
    const fractions = Array.from(normalize(text))
      .filter((c) => square.includes(c))
      .map(fraction)
    const input = fractions.flatMap((f) => Array.from(f.pair))
    if (input.length === 0) return empty
    const table = { ...columnar(input.length, columnKey), input }
    const output = table.order.map((i) => input[i]).join('')
    return { square, output, fractions, table }
  }

  const cipher = Array.from(text.toUpperCase()).filter((c) => LABELS.includes(c))
  if (cipher.length === 0) return empty
  const layout = columnar(cipher.length, columnKey)
  const input = Array<string>(cipher.length)
  layout.order.forEach((from, to) => (input[from] = cipher[to]))
  const fractions = (input.join('').match(/../g) ?? []).map((pair) => ({
    pair,
    letter: square[LABELS.indexOf(pair[0]) * 6 + LABELS.indexOf(pair[1])],
  }))
  return {
    square,
    output: fractions.map((f) => f.letter).join(''),
    fractions,
    table: { ...layout, input },
  }
}
