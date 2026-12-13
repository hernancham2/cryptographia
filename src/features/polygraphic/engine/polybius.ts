/** Cuadrado de Polibio: cada signo se cambia por su fila y su columna. */
import { normalize } from '@/lib/alphabet'
import type { Size } from '@/lib/keysquare'

export interface PolybiusStep {
  letter: string
  row: number
  column: number
}

const at = (letter: string, row: number, column: number) => ({ letter, row, column })

export function encode(text: string, square: string, size: Size) {
  const words = normalize(text).split(/\s+/).filter(Boolean)
  const steps: PolybiusStep[] = []
  const output = words
    .map((word) =>
      Array.from(size === 5 ? word.replace(/J/g, 'I') : word)
        .filter((c) => square.includes(c))
        .map((c) => {
          const index = square.indexOf(c)
          const step = at(c, Math.floor(index / size) + 1, (index % size) + 1)
          steps.push(step)
          return `${step.row}${step.column}`
        })
        .join(' '),
    )
    .filter(Boolean)
    .join(' / ')
  return { steps, output }
}

/** Lee las cifras de dos en dos; la barra separa palabras. */
export function decode(text: string, square: string, size: Size) {
  const steps: PolybiusStep[] = []
  let invalid = 0
  const output = text
    .split('/')
    .map((word) => {
      const digits = word.replace(/\D/g, '')
      invalid += digits.length % 2
      return (digits.match(/../g) ?? [])
        .map((pair) => {
          const [row, column] = Array.from(pair, Number)
          if (row < 1 || column < 1 || row > size || column > size) {
            invalid++
            return '?'
          }
          const letter = square[(row - 1) * size + column - 1]
          steps.push(at(letter, row, column))
          return letter
        })
        .join('')
    })
    .filter(Boolean)
    .join(' ')
  return { steps, output, invalid }
}
