/**
 * VIC simplificado. El original (espías soviéticos, años 50) derivaba sus claves con un
 * procedimiento largo; aquí se conservan sus tres ideas: tablero escalonado, clave de
 * suma en cadena y transposición.
 */
import type { Direction } from '@/lib/alphabet'
import { normalize } from '@/lib/alphabet'
import { columnar, keyColumns } from '@/lib/columnar'
import type { Layout } from '@/lib/columnar'
import { mod } from '@/lib/modular'

/** Las dos columnas sin letra en la fila superior: sus números abren las otras filas. */
export const BLANKS = [2, 6]
const TOP = 'ESARONIL'
const SYMBOLS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ./'

/**
 * Tres filas de diez casillas. Arriba van las ocho letras frecuentes (un dígito); abajo,
 * el resto ordenado por la palabra clave (dos dígitos). `/` separa palabras.
 */
export function checkerboard(keyword: string) {
  const rest = [
    ...new Set(
      Array.from(normalize(keyword) + SYMBOLS).filter(
        (c) => SYMBOLS.includes(c) && !TOP.includes(c),
      ),
    ),
  ]
  const top = Array.from(TOP)
  for (const blank of BLANKS) top.splice(blank, 0, '')
  const rows = [top, rest.slice(0, 10), rest.slice(10)]
  const codes = new Map<string, string>()
  rows.forEach((row, r) =>
    row.forEach((symbol, column) => {
      if (symbol) codes.set(symbol, `${r ? BLANKS[r - 1] : ''}${column}`)
    }),
  )
  return { rows, codes }
}

/** Suma en cadena: cada dígito nuevo es la suma (mód. 10) de dos anteriores. */
export function chainKey(seed: string, length: number) {
  const digits = Array.from(seed.replace(/\D/g, ''), Number)
  if (digits.length < 2) return []
  const width = digits.length
  for (let i = 0; digits.length < length + width; i++) {
    digits.push((digits[i] + digits[i + 1]) % 10)
  }
  // La semilla no se usa como clave: se toman los dígitos generados.
  return digits.slice(width, width + length)
}

export interface VicSettings {
  keyword: string
  seed: string
  columnKey: string
}

const group = (text: string) => text.match(/.{1,5}/g)?.join(' ') ?? ''

export function vic(
  text: string,
  { keyword, seed, columnKey }: VicSettings,
  direction: Direction,
) {
  const board = checkerboard(keyword)
  const empty = {
    board,
    output: '',
    letters: [] as { symbol: string; code: string }[],
    digits: [] as number[],
    key: [] as number[],
    added: [] as number[],
    table: null as (Layout & { input: string[] }) | null,
  }
  if (keyColumns(columnKey).columns.length === 0 || chainKey(seed, 1).length === 0) {
    return empty
  }

  if (direction === 'encrypt') {
    const words = normalize(text).trim().replace(/\s+/g, '/')
    const letters = Array.from(words)
      .filter((c) => board.codes.has(c))
      .map((symbol) => ({ symbol, code: board.codes.get(symbol)! }))
    const digits = Array.from(letters.map((l) => l.code).join(''), Number)
    if (digits.length === 0) return empty
    const key = chainKey(seed, digits.length)
    const added = digits.map((d, i) => mod(d + key[i], 10))
    const input = added.map(String)
    const table = { ...columnar(input.length, columnKey), input }
    const output = group(table.order.map((i) => input[i]).join(''))
    return { board, output, letters, digits, key, added, table }
  }

  const cipher = Array.from(text.replace(/\D/g, ''))
  if (cipher.length === 0) return empty
  const layout = columnar(cipher.length, columnKey)
  const input = Array<string>(cipher.length)
  layout.order.forEach((from, to) => (input[from] = cipher[to]))
  const added = input.map(Number)
  const key = chainKey(seed, added.length)
  const digits = added.map((d, i) => mod(d - key[i], 10))

  const symbols = new Map([...board.codes].map(([symbol, code]) => [code, symbol]))
  const letters: { symbol: string; code: string }[] = []
  for (let i = 0; i < digits.length; i++) {
    const long = BLANKS.includes(digits[i])
    const code = long ? `${digits[i]}${digits[i + 1] ?? ''}` : `${digits[i]}`
    if (long) i++
    letters.push({ symbol: symbols.get(code) ?? '?', code })
  }
  return {
    board,
    output: letters.map((l) => (l.symbol === '/' ? ' ' : l.symbol)).join(''),
    letters,
    digits,
    key,
    added,
    table: { ...layout, input },
  }
}
