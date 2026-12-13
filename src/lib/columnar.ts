/** Rejillas de transposición y la columnar por clave, que usan varios cifrados. */
import { ALPHABET_27, normalize } from '@/lib/alphabet'

export interface Layout {
  /** Posición (en la entrada) de la letra de cada casilla; `null` si queda vacía. */
  grid: (number | null)[][]
  /** Posiciones de la entrada en el orden en que salen. */
  order: number[]
  /** Clave sobre las columnas, con el turno de lectura de cada una (desde 1). */
  header?: { letter: string; turn: number }[]
}

export const rowsOf = (length: number, width: number) => Math.ceil(length / width)

export const emptyGrid = (rows: number, columns: number): (number | null)[][] =>
  Array.from({ length: rows }, () => Array<number | null>(columns).fill(null))

export const rowMajor = (length: number, width: number) => {
  const grid = emptyGrid(rowsOf(length, width), width)
  for (let i = 0; i < length; i++) grid[Math.floor(i / width)][i % width] = i
  return grid
}

export const present = (cells: (number | null)[]) =>
  cells.filter((c): c is number => c !== null)

export const byColumns = (grid: (number | null)[][], columns: number[]) =>
  present(columns.flatMap((column) => grid.map((row) => row[column])))

const SORTING = `0123456789${ALPHABET_27}`

/** Las letras y cifras de la clave, con el turno de cada columna por orden alfabético. */
export function keyColumns(keyword: string) {
  const letters = Array.from(normalize(keyword, ALPHABET_27)).filter((c) =>
    SORTING.includes(c),
  )
  const sorted = letters
    .map((letter, column) => ({ letter, column }))
    .toSorted(
      (a, b) =>
        SORTING.indexOf(a.letter) - SORTING.indexOf(b.letter) || a.column - b.column,
    )
  const columns = sorted.map((s) => s.column)
  const header = letters.map((letter, column) => ({
    letter,
    turn: columns.indexOf(column) + 1,
  }))
  return { columns, header }
}

export function columnar(length: number, keyword: string): Layout {
  const { columns, header } = keyColumns(keyword)
  const grid = rowMajor(length, columns.length)
  return { grid, order: byColumns(grid, columns), header }
}
