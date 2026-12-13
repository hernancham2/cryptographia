/** Cuatro cuadrados: dos sin clave para el mensaje y dos con clave para el cifrado. */
import type { Direction } from '@/lib/alphabet'
import { normalize } from '@/lib/alphabet'
import { buildSquare } from '@/lib/keysquare'

export function fourSquare(
  text: string,
  { first, second }: { first: string; second: string },
  direction: Direction,
) {
  const plain = buildSquare('', 5)
  const topRight = buildSquare(first, 5)
  const bottomLeft = buildSquare(second, 5)
  const letters = Array.from(normalize(text).replace(/J/g, 'I')).filter((c) =>
    plain.includes(c),
  )
  if (letters.length % 2) letters.push('X')

  const encrypting = direction === 'encrypt'
  const [readA, readB] = encrypting ? [plain, plain] : [topRight, bottomLeft]
  const [writeA, writeB] = encrypting ? [topRight, bottomLeft] : [plain, plain]

  const steps = (letters.join('').match(/../g) ?? []).map((input) => {
    const a = readA.indexOf(input[0])
    const b = readB.indexOf(input[1])
    // Las esquinas opuestas del rectángulo: fila de una, columna de la otra.
    const output =
      writeA[Math.floor(a / 5) * 5 + (b % 5)] + writeB[Math.floor(b / 5) * 5 + (a % 5)]
    return { input, output }
  })
  return {
    plain,
    topRight,
    bottomLeft,
    steps,
    output: steps.map((s) => s.output).join(' '),
  }
}
