export const ALPHABET_26 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
export const ALPHABET_27 = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'

export type Direction = 'encrypt' | 'decrypt'

/** Mayúsculas y sin tildes. La Ñ solo se conserva si el alfabeto la incluye. */
export function normalize(text: string, alphabet: string = ALPHABET_26): string {
  const keep = alphabet.includes('Ñ')
  return Array.from(text.normalize('NFC').toUpperCase(), (c) =>
    keep && c === 'Ñ' ? c : c.normalize('NFD').replace(/[̀-ͯ]/g, ''),
  ).join('')
}

export const onlyLetters = (text: string, alphabet: string = ALPHABET_26) =>
  Array.from(normalize(text, alphabet)).filter((c) => alphabet.includes(c))
