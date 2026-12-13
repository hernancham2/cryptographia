import { normalize } from '@/lib/alphabet'

/** 5×5 junta I y J; 6×6 añade las cifras. */
export type Size = 5 | 6

const base = (size: Size) =>
  size === 5 ? 'ABCDEFGHIKLMNOPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

/** El cuadrado relleno primero con la palabra clave, sin repetir, y luego el resto. */
export function buildSquare(keyword: string, size: Size = 5) {
  const clean = normalize(keyword)
  const key = size === 5 ? clean.replace(/J/g, 'I') : clean
  const alphabet = base(size)
  return [
    ...new Set(Array.from(key + alphabet).filter((c) => alphabet.includes(c))),
  ].join('')
}
