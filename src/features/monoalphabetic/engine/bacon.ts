/** Cifrado biliteral de Bacon: cada letra es un grupo de cinco símbolos `a` o `b`. */
import { ALPHABET_26, normalize, onlyLetters } from '@/lib/alphabet'

/** `classic` usa 24 letras (I = J, U = V); `modern` distingue las 26. */
export type Variant = 'classic' | 'modern'

export const lettersOf = (variant: Variant) =>
  variant === 'classic' ? 'ABCDEFGHIKLMNOPQRSTUWXYZ' : ALPHABET_26

export function codeOf(letter: string, variant: Variant) {
  const merged =
    variant === 'classic' ? letter.replace('J', 'I').replace('V', 'U') : letter
  const index = lettersOf(variant).indexOf(merged)
  return index.toString(2).padStart(5, '0').replace(/0/g, 'a').replace(/1/g, 'b')
}

export const encode = (text: string, variant: Variant) =>
  onlyLetters(text).map((letter) => ({ letter, code: codeOf(letter, variant) }))

/** Lee grupos de cinco; un grupo sin letra asignada se muestra como `?`. */
export function decode(bits: string, variant: Variant) {
  const groups = bits.match(/.{5}/g) ?? []
  return {
    items: groups.map((code) => {
      const index = parseInt(code.replace(/a/g, '0').replace(/b/g, '1'), 2)
      return { letter: lettersOf(variant)[index] ?? '?', code }
    }),
    leftover: bits.length % 5,
  }
}

export const parseBits = (text: string) => text.toLowerCase().replace(/[^ab]/g, '')

const isLetter = (c: string) => /\p{L}/u.test(c)

/** En un texto camuflado, minúscula es `a` y mayúscula es `b`. */
export const bitsFromCover = (text: string) =>
  Array.from(text)
    .filter(isLetter)
    .map((c) => (c === c.toLowerCase() ? 'a' : 'b'))
    .join('')

/**
 * Esconde los bits en las mayúsculas de `cover`. El resultado se corta en la última letra
 * usada, para que al leerlo no aparezcan letras de más.
 */
export function disguise(bits: string, cover: string) {
  let used = 0
  let text = ''
  for (const c of cover) {
    if (used === bits.length) break
    if (!isLetter(c)) text += c
    else text += bits[used++] === 'b' ? c.toUpperCase() : c.toLowerCase()
  }
  return { text, missing: bits.length - used }
}

export const coverLetters = (cover: string) => normalize(cover).replace(/[^A-Z]/g, '')
