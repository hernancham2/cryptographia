/** Hill: C = K · P (mod m), con los bloques como vectores columna. */
import { onlyLetters } from '@/lib/alphabet'
import type { Direction } from '@/lib/alphabet'
import { gcd, mod, modInverse } from '@/lib/modular'

export type Matrix = number[][]

const minor = (matrix: Matrix, row: number, column: number) =>
  matrix.filter((_, i) => i !== row).map((line) => line.filter((_, j) => j !== column))

export function determinant(matrix: Matrix): number {
  if (matrix.length === 1) return matrix[0][0]
  return matrix[0].reduce(
    (sum, value, j) => sum + (-1) ** j * value * determinant(minor(matrix, 0, j)),
    0,
  )
}

export const isInvertible = (matrix: Matrix, m: number) =>
  gcd(mod(determinant(matrix), m), m) === 1

/** Inversa módulo m: det⁻¹ · adjunta. Devuelve `null` si no existe. */
export function inverse(matrix: Matrix, m: number): Matrix | null {
  if (!isInvertible(matrix, m)) return null
  const factor = modInverse(mod(determinant(matrix), m), m)
  return matrix.map((line, i) =>
    line.map((_, j) =>
      mod(factor * (-1) ** (i + j) * determinant(minor(matrix, j, i)), m),
    ),
  )
}

export interface HillStep {
  input: string
  output: string
  vector: number[]
  /** Producto de cada fila antes de reducir módulo m. */
  sums: number[]
  result: number[]
}

export function hill(text: string, key: Matrix, alphabet: string, direction: Direction) {
  const m = alphabet.length
  const size = key.length
  const matrix = direction === 'encrypt' ? key : inverse(key, m)
  if (!matrix || !isInvertible(key, m)) return { matrix: null, steps: [], output: '' }

  const letters = onlyLetters(text, alphabet)
  while (letters.length % size !== 0) letters.push('X')

  const steps: HillStep[] = []
  for (let i = 0; i < letters.length; i += size) {
    const block = letters.slice(i, i + size)
    const vector = block.map((c) => alphabet.indexOf(c))
    const sums = matrix.map((line) =>
      line.reduce((sum, value, j) => sum + value * vector[j], 0),
    )
    const result = sums.map((s) => mod(s, m))
    steps.push({
      input: block.join(''),
      output: result.map((v) => alphabet[v]).join(''),
      vector,
      sums,
      result,
    })
  }
  return { matrix, steps, output: steps.map((s) => s.output).join('') }
}

/** Rellena la matriz por filas con las letras de una palabra, repitiéndola si es corta. */
export function matrixFromWord(
  word: string,
  size: number,
  alphabet: string,
): Matrix | null {
  const letters = onlyLetters(word, alphabet)
  if (letters.length === 0) return null
  return Array.from({ length: size }, (_row, i) =>
    Array.from({ length: size }, (_column, j) =>
      alphabet.indexOf(letters[(i * size + j) % letters.length]),
    ),
  )
}
