/**
 * Cada método de transposición es una rejilla: dónde se escribe cada letra y en qué
 * orden se lee. De ahí salen tanto el cifrado como el descifrado.
 */
import {
  byColumns,
  emptyGrid,
  keyColumns,
  present,
  rowMajor,
  rowsOf,
} from '@/lib/columnar'
import type { Layout } from '@/lib/columnar'

export type Route = 'spiral' | 'spiralRight' | 'snake' | 'diagonal'

/** La tira enrollada da `faces` renglones; al desenrollarla se lee por columnas. */
export function scytale(length: number, faces: number): Layout {
  const width = Math.max(1, rowsOf(length, faces))
  const grid = rowMajor(length, width)
  const columns = Array.from({ length: width }, (_, i) => i)
  return { grid, order: byColumns(grid, columns) }
}

export function railFence(length: number, rails: number): Layout {
  const grid = emptyGrid(rails, length)
  const cycle = 2 * (rails - 1)
  for (let i = 0; i < length; i++) {
    const phase = i % cycle
    grid[phase < rails ? phase : cycle - phase][i] = i
  }
  return { grid, order: present(grid.flat()) }
}

/**
 * Columnar interrumpida: el renglón 1 termina bajo la columna de turno 1, el renglón 2
 * bajo la de turno 2, y así sucesivamente. El resto del renglón queda vacío.
 */
export function interrupted(length: number, keyword: string): Layout {
  const { columns, header } = keyColumns(keyword)
  const grid: (number | null)[][] = []
  let next = 0
  for (let row = 0; next < length; row++) {
    const end = columns[row % columns.length]
    const line = Array<number | null>(columns.length).fill(null)
    for (let column = 0; column <= end && next < length; column++) line[column] = next++
    grid.push(line)
  }
  return { grid, order: byColumns(grid, columns), header }
}

type Cell = [row: number, column: number]

function spiral(rows: number, columns: number, fromRight: boolean): Cell[] {
  const path: Cell[] = []
  const total = rows * columns
  const seen = new Set<string>()
  // Sentido horario: desde la izquierda se empieza hacia el este; desde la derecha, al sur.
  const moves: Cell[] = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ]
  let direction = fromRight ? 1 : 0
  let [row, column] = [0, fromRight ? columns - 1 : 0]
  while (path.length < total) {
    path.push([row, column])
    seen.add(`${row},${column}`)
    for (let turn = 0; turn < 4; turn++) {
      const [dr, dc] = moves[(direction + turn) % 4]
      const [r, c] = [row + dr, column + dc]
      if (r >= 0 && r < rows && c >= 0 && c < columns && !seen.has(`${r},${c}`)) {
        direction = (direction + turn) % 4
        ;[row, column] = [r, c]
        break
      }
    }
  }
  return path
}

function routePath(route: Route, rows: number, columns: number): Cell[] {
  if (route === 'spiral') return spiral(rows, columns, false)
  if (route === 'spiralRight') return spiral(rows, columns, true)
  const all = Array.from({ length: columns }, (_column, column) =>
    Array.from({ length: rows }, (_row, row): Cell => [row, column]),
  )
  if (route === 'snake') {
    return all.flatMap((cells, column) => (column % 2 ? cells.toReversed() : cells))
  }
  return all.flat().toSorted((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[0] - b[0])
}

export function routeLayout(length: number, width: number, route: Route): Layout {
  const grid = rowMajor(length, width)
  const path = routePath(route, grid.length, width)
  return { grid, order: present(path.map(([row, column]) => grid[row][column])) }
}
