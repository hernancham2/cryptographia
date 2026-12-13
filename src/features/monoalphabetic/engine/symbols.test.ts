import { describe, expect, it } from 'vitest'
import { ALPHABET_26 } from '@/lib/alphabet'
import { bitsFromCover, codeOf, decode, disguise, encode } from './bacon'
import { SYMBOLS } from './chaucer'
import { glyphOf } from './pigpen'

const bitsOf = (text: string) =>
  encode(text, 'classic')
    .map((i) => i.code)
    .join('')

describe('Bacon', () => {
  it('codifica en grupos de cinco', () => {
    expect(codeOf('A', 'modern')).toBe('aaaaa')
    expect(codeOf('B', 'modern')).toBe('aaaab')
    expect(codeOf('H', 'classic')).toBe('aabbb')
    expect(codeOf('J', 'classic')).toBe(codeOf('I', 'classic'))
    expect(codeOf('J', 'modern')).not.toBe(codeOf('I', 'modern'))
  })

  it('se recupera desde un texto camuflado', () => {
    const { text, missing } = disguise(bitsOf('HOLA'), 'La reunión empieza a las ocho')
    expect(missing).toBe(0)
    const read = decode(bitsFromCover(text), 'classic')
    expect(read.items.map((i) => i.letter).join('')).toBe('HOLA')
  })

  it('avisa si el texto tapadera es corto', () => {
    expect(disguise(bitsOf('HOLA'), 'corto').missing).toBe(15)
  })
})

describe('símbolos', () => {
  it('cada letra tiene un símbolo distinto', () => {
    const glyphs = Array.from(ALPHABET_26, (l) => JSON.stringify(glyphOf(l)))
    expect(new Set(glyphs).size).toBe(26)
    expect(new Set(SYMBOLS).size).toBe(26)
  })
})
