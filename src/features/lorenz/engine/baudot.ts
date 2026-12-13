/**
 * Código Baudot-Murray (ITA2). Cada carácter es un número de 0 a 31; el bit menos
 * significativo es el primer impulso de la cinta.
 */

export const FIGS = 0x1b
export const LTRS = 0x1f
const SPACE = 0x04
const CR = 0x08
const LF = 0x02

/**
 * Un símbolo por código, para escribir el texto cifrado. Los que no son letras usan
 * la notación de Bletchley Park: / nulo, 9 espacio, 3 retorno, 4 salto de línea,
 * 5 cifras y 8 letras.
 */
export const SYMBOLS = '/E4A9SIU3DRJNFCKTZLWHYPQOBG5MXV8'

/** Posición = código; un espacio marca los códigos sin carácter imprimible. */
const FIGURES = " 3 - '87  4 ,!:(5+)2£6019?& ./= "

export const codeToSymbol = (code: number) => SYMBOLS[code]

/** Bits en el orden de los impulsos (1 a 5), como en la práctica. */
export const codeToBits = (code: number): number[] =>
  Array.from({ length: 5 }, (_, i) => (code >> i) & 1)

export const bitsToCode = (bits: number[]) =>
  bits.reduce((code, bit, i) => code | (bit << i), 0)

export interface Encoded {
  codes: number[]
  /** Caracteres que no existen en ITA2 y se han descartado. */
  ignored: number
}

/** Convierte texto a códigos, intercalando los cambios a cifras y letras. */
export function encodeText(text: string): Encoded {
  const plain = text.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase()
  const codes: number[] = []
  let figures = false
  let ignored = 0
  const shift = (next: boolean) => {
    if (figures !== next) codes.push(next ? FIGS : LTRS)
    figures = next
  }
  for (const ch of plain) {
    if (ch === ' ') codes.push(SPACE)
    else if (ch === '\n') codes.push(CR, LF)
    else if (ch >= 'A' && ch <= 'Z') {
      shift(false)
      codes.push(SYMBOLS.indexOf(ch))
    } else {
      const code = FIGURES.indexOf(ch)
      if (code < 0) ignored++
      else {
        shift(true)
        codes.push(code)
      }
    }
  }
  return { codes, ignored }
}

export function decodeText(codes: number[]): string {
  let figures = false
  let out = ''
  for (const code of codes) {
    if (code === FIGS) figures = true
    else if (code === LTRS) figures = false
    else if (code === SPACE) out += ' '
    else if (code === LF) out += '\n'
    else if (code !== CR && code !== 0) {
      const ch = figures ? FIGURES[code] : SYMBOLS[code]
      if (ch !== ' ') out += ch
    }
  }
  return out
}

/** Lee texto cifrado en la notación de `SYMBOLS`; los blancos solo separan grupos. */
export function parseSymbols(text: string): Encoded {
  const codes: number[] = []
  let ignored = 0
  for (const ch of text.toUpperCase().replace(/\s+/g, '')) {
    const code = SYMBOLS.indexOf(ch)
    if (code < 0) ignored++
    else codes.push(code)
  }
  return { codes, ignored }
}
