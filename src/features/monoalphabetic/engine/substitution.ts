/** Atbash, César y Afín: sustituciones que se calculan con aritmética modular. */
import { normalize } from '@/lib/alphabet'
import type { Direction } from '@/lib/alphabet'
import { mod, modInverse } from '@/lib/modular'

export type Key =
  | { method: 'atbash' }
  | { method: 'caesar'; shift: number }
  | { method: 'affine'; a: number; b: number }

export function substitute(key: Key, x: number, m: number, direction: Direction) {
  const sign = direction === 'encrypt' ? 1 : -1
  if (key.method === 'atbash') return m - 1 - x
  if (key.method === 'caesar') return mod(x + sign * key.shift, m)
  return direction === 'encrypt'
    ? mod(key.a * x + key.b, m)
    : mod(modInverse(key.a, m) * (x - key.b), m)
}

/** La operación escrita con sus números, para mostrarla paso a paso. */
export function explain(key: Key, x: number, m: number, direction: Direction) {
  const y = substitute(key, x, m, direction)
  if (key.method === 'atbash') return `${m - 1} − ${x} = ${y}`
  const encrypting = direction === 'encrypt'
  if (key.method === 'caesar') {
    return `(${x} ${encrypting ? '+' : '−'} ${key.shift}) mod ${m} = ${y}`
  }
  return encrypting
    ? `(${key.a} × ${x} + ${key.b}) mod ${m} = ${y}`
    : `${modInverse(key.a, m)} × (${x} − ${key.b}) mod ${m} = ${y}`
}

export interface LetterStep {
  input: string
  output: string
  x: number
  y: number
}

/** Lo que no está en el alfabeto (espacios, signos) se copia sin cambios. */
export function transform(
  text: string,
  key: Key,
  alphabet: string,
  direction: Direction,
) {
  const steps: LetterStep[] = []
  const output = Array.from(normalize(text, alphabet), (c) => {
    const x = alphabet.indexOf(c)
    if (x < 0) return c
    const y = substitute(key, x, alphabet.length, direction)
    steps.push({ input: c, output: alphabet[y], x, y })
    return alphabet[y]
  }).join('')
  return { output, steps }
}
