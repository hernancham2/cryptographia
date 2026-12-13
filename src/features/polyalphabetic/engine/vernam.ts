/**
 * Vernam / libreta de un solo uso. La clave es tan larga como el mensaje y no se repite.
 * `letters` suma módulo 26; `bits` hace XOR sobre los bytes UTF-8.
 */
import { ALPHABET_26, onlyLetters } from '@/lib/alphabet'
import type { Direction } from '@/lib/alphabet'
import { mod } from '@/lib/modular'

export interface VernamStep {
  /** Lo que se muestra en la ficha: la letra, o el byte de entrada en hexadecimal. */
  input: string
  key: string
  output: string
  x: number
  k: number
  y: number
}

export function vernamLetters(text: string, key: string, direction: Direction) {
  const message = onlyLetters(text)
  const pad = onlyLetters(key)
  const steps: VernamStep[] = message.slice(0, pad.length).map((input, i) => {
    const x = ALPHABET_26.indexOf(input)
    const k = ALPHABET_26.indexOf(pad[i])
    const y = mod(direction === 'encrypt' ? x + k : x - k, 26)
    return { input, key: pad[i], output: ALPHABET_26[y], x, k, y }
  })
  return {
    steps,
    output: steps.map((s) => s.output).join(''),
    /** Letras de clave que faltan para cubrir el mensaje. */
    missing: Math.max(0, message.length - pad.length),
  }
}

export const toHex = (bytes: ArrayLike<number>) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0').toUpperCase()).join('')

export const fromHex = (text: string) =>
  (text.replace(/[^0-9a-f]/gi, '').match(/../g) ?? []).map((pair) => parseInt(pair, 16))

/** Al cifrar entra texto y sale hexadecimal; al descifrar, al revés. */
export function vernamBits(text: string, keyHex: string, direction: Direction) {
  const encrypting = direction === 'encrypt'
  const message = encrypting ? Array.from(new TextEncoder().encode(text)) : fromHex(text)
  const pad = fromHex(keyHex)
  const steps: VernamStep[] = message.slice(0, pad.length).map((x, i) => {
    const k = pad[i]
    const y = x ^ k
    return { input: toHex([x]), key: toHex([k]), output: toHex([y]), x, k, y }
  })
  const bytes = steps.map((s) => s.y)
  return {
    steps,
    output: encrypting ? toHex(bytes) : new TextDecoder().decode(new Uint8Array(bytes)),
    missing: Math.max(0, message.length - pad.length),
  }
}

/** Entero uniforme en [0, max) con el generador criptográfico del navegador. */
function randomBelow(max: number) {
  const limit = 256 - (256 % max)
  const byte = new Uint8Array(1)
  do crypto.getRandomValues(byte)
  while (byte[0] >= limit)
  return byte[0] % max
}

export const randomLetters = (length: number) =>
  Array.from({ length }, () => ALPHABET_26[randomBelow(26)]).join('')

export const randomHex = (length: number) =>
  toHex(Array.from({ length }, () => randomBelow(256)))

/**
 * La clave con la que `cipher` «descifraría» como `plain`. Que exista para cualquier
 * texto de la misma longitud es lo que hace perfecto el secreto.
 */
export const keyFor = (cipher: string, plain: string) => {
  const wanted = onlyLetters(plain)
  return onlyLetters(cipher)
    .slice(0, wanted.length)
    .map(
      (c, i) =>
        ALPHABET_26[mod(ALPHABET_26.indexOf(c) - ALPHABET_26.indexOf(wanted[i]), 26)],
    )
    .join('')
}
