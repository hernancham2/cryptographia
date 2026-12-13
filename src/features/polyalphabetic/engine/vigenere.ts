/** Vigenère: un César distinto por cada letra, marcado por la palabra clave. */
import { normalize, onlyLetters } from '@/lib/alphabet'
import type { Direction } from '@/lib/alphabet'
import { mod } from '@/lib/modular'

export interface VigenereStep {
  input: string
  keyLetter: string
  output: string
  x: number
  k: number
  y: number
}

/** Los signos fuera del alfabeto se copian y no consumen clave. */
export function vigenere(
  text: string,
  keyword: string,
  alphabet: string,
  direction: Direction,
) {
  const key = onlyLetters(keyword, alphabet)
  const steps: VigenereStep[] = []
  const output = Array.from(normalize(text, alphabet), (c) => {
    const x = alphabet.indexOf(c)
    if (x < 0 || key.length === 0) return c
    const keyLetter = key[steps.length % key.length]
    const k = alphabet.indexOf(keyLetter)
    const y = mod(direction === 'encrypt' ? x + k : x - k, alphabet.length)
    steps.push({ input: c, keyLetter, output: alphabet[y], x, k, y })
    return alphabet[y]
  }).join('')
  return { output, steps }
}
