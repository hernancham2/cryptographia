/**
 * Disco de Alberti (c. 1467). El anillo exterior es fijo, en mayúsculas; el interior, en
 * minúsculas, gira. Se coloca la letra índice del anillo interior bajo una mayúscula
 * clave, que se escribe en el propio criptograma, y cada cierto número de letras se
 * cambia de posición.
 */
import { normalize } from '@/lib/alphabet'
import type { Direction } from '@/lib/alphabet'
import { mod } from '@/lib/modular'

export const OUTER = 'ABCDEFGILMNOPQRSTVXZ1234'
export const INNER = 'gklnprtuz&xysomqihfdbace'
const SIZE = OUTER.length

export const keyLetters = (text: string) =>
  Array.from(normalize(text)).filter((c) => /[A-Z]/.test(c) && OUTER.includes(c))

/** Adapta el mensaje a las 20 letras (y 4 cifras) del anillo exterior. */
export function prepare(text: string) {
  const replacements: Record<string, string> = {
    H: '',
    J: 'I',
    K: 'C',
    U: 'V',
    W: 'VV',
    Y: 'I',
  }
  const changed = new Set<string>()
  let output = ''
  for (const c of normalize(text)) {
    if (c in replacements) {
      changed.add(c)
      output += replacements[c]
    } else if (OUTER.includes(c)) output += c
  }
  return { text: output, changed: [...changed] }
}

/** Cuántos puestos está girado el disco con `index` situado bajo `capital`. */
export const offsetFor = (capital: string, index: string) =>
  mod(INNER.indexOf(index) - OUTER.indexOf(capital), SIZE)

export const innerAt = (position: number, offset: number) =>
  INNER[mod(position + offset, SIZE)]

export interface AlbertiStep {
  input: string
  output: string
  /** Mayúscula bajo la que está la letra índice en ese momento. */
  capital: string
  offset: number
}

export function alberti(
  text: string,
  { key, index, period }: { key: string; index: string; period: number },
  direction: Direction,
) {
  const steps: AlbertiStep[] = []
  let output = ''

  if (direction === 'encrypt') {
    const capitals = keyLetters(key)
    if (capitals.length === 0) return { steps, output }
    const message = prepare(text).text
    for (const [i, input] of Array.from(message).entries()) {
      const capital = capitals[Math.floor(i / period) % capitals.length]
      const offset = offsetFor(capital, index)
      const letter = innerAt(OUTER.indexOf(input), offset)
      if (i % period === 0) output += capital
      output += letter
      steps.push({ input, output: letter, capital, offset })
    }
    return { steps, output }
  }

  // Al descifrar, cada mayúscula del criptograma dice cómo girar el disco.
  let capital = ''
  for (const c of text) {
    if (c !== c.toLowerCase() && OUTER.includes(c)) capital = c
    else if (capital && INNER.includes(c)) {
      const offset = offsetFor(capital, index)
      const letter = OUTER[mod(INNER.indexOf(c) - offset, SIZE)]
      output += letter
      steps.push({ input: c, output: letter, capital, offset })
    }
  }
  return { steps, output }
}
