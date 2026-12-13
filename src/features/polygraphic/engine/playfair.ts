/** Playfair: cifra parejas de letras con un cuadrado 5×5 (I y J comparten casilla). */
import { onlyLetters } from '@/lib/alphabet'
import type { Direction } from '@/lib/alphabet'
import { mod } from '@/lib/modular'

export type Rule = 'row' | 'column' | 'rectangle'

export interface Digraph {
  input: string
  output: string
  rule: Rule
}

const letters = (text: string) => onlyLetters(text).map((c) => (c === 'J' ? 'I' : c))

/**
 * Parte el mensaje en parejas. Una letra doble se separa con X (o Q si es una X), y si
 * sobra una letra se completa igual.
 */
export function pairs(text: string) {
  const list = letters(text)
  const result: string[] = []
  for (let i = 0; i < list.length; i++) {
    const first = list[i]
    const filler = first === 'X' ? 'Q' : 'X'
    const second = list[i + 1]
    if (second === undefined || second === first) result.push(first + filler)
    else {
      result.push(first + second)
      i++
    }
  }
  return result
}

/** Posiciones (0–24) de la pareja cifrada o descifrada y la regla que se aplicó. */
export function transformPair(
  pair: string,
  square: string,
  direction: Direction,
): Digraph {
  const shift = direction === 'encrypt' ? 1 : -1
  const [a, b] = Array.from(pair, (c) => square.indexOf(c))
  const [rowA, colA] = [Math.floor(a / 5), a % 5]
  const [rowB, colB] = [Math.floor(b / 5), b % 5]
  const at = (row: number, column: number) => square[mod(row, 5) * 5 + mod(column, 5)]
  if (rowA === rowB) {
    return {
      input: pair,
      output: at(rowA, colA + shift) + at(rowB, colB + shift),
      rule: 'row',
    }
  }
  if (colA === colB) {
    return {
      input: pair,
      output: at(rowA + shift, colA) + at(rowB + shift, colB),
      rule: 'column',
    }
  }
  return { input: pair, output: at(rowA, colB) + at(rowB, colA), rule: 'rectangle' }
}

export function playfair(text: string, square: string, direction: Direction) {
  // Un criptograma ya viene en parejas; no se le añaden rellenos.
  const list =
    direction === 'encrypt' ? pairs(text) : (letters(text).join('').match(/../g) ?? [])
  const steps = list
    .filter((pair) => pair[0] !== pair[1])
    .map((pair) => transformPair(pair, square, direction))
  return {
    steps,
    output: steps.map((s) => s.output).join(' '),
    invalid:
      list.length -
      steps.length +
      (direction === 'decrypt' ? letters(text).length % 2 : 0),
  }
}
