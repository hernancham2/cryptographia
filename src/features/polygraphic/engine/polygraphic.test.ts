import { describe, expect, it } from 'vitest'
import { ALPHABET_26 } from '@/lib/alphabet'
import { buildSquare } from '@/lib/keysquare'
import { hill, inverse, matrixFromWord } from './hill'
import { pairs, playfair } from './playfair'
import { decode, encode } from './polybius'

describe('Polibio', () => {
  it('cambia cada letra por fila y columna', () => {
    const square = buildSquare('', 5)
    expect(square).toHaveLength(25)
    expect(encode('Hola mundo', square, 5).output).toBe('23 34 31 11 / 32 45 33 14 34')
    expect(decode('23 34 31 11 / 32 45 33 14 34', square, 5).output).toBe('HOLA MUNDO')
  })

  it('el cuadrado 6×6 admite cifras', () => {
    const square = buildSquare('CLAVE', 6)
    expect(square).toHaveLength(36)
    const { output } = encode('J 2030', square, 6)
    expect(decode(output, square, 6).output).toBe('J 2030')
  })

  it('cuenta las coordenadas imposibles', () => {
    expect(decode('11 99 2', buildSquare('', 5), 5).invalid).toBe(2)
  })
})

describe('Playfair', () => {
  const square = buildSquare('PLAYFAIR EXAMPLE')

  it('reproduce el ejemplo clásico', () => {
    const { output } = playfair('Hide the gold in the tree stump', square, 'encrypt')
    expect(output.replace(/ /g, '')).toBe('BMODZBXDNABEKUDMUIXMMOUVIF')
  })

  it('separa las letras dobles y completa la última', () => {
    expect(pairs('BALLOON')).toEqual(['BA', 'LX', 'LO', 'ON'])
    expect(pairs('SOL')).toEqual(['SO', 'LX'])
  })

  it('al descifrar quedan los rellenos', () => {
    const cipher = playfair('TREE', square, 'encrypt').output
    expect(playfair(cipher, square, 'decrypt').output).toBe('TR EX EX')
  })
})

describe('Hill', () => {
  it('reproduce el ejemplo 2×2', () => {
    const key = [
      [3, 3],
      [2, 5],
    ]
    expect(hill('HELP', key, ALPHABET_26, 'encrypt').output).toBe('HIAT')
    expect(hill('HIAT', key, ALPHABET_26, 'decrypt').output).toBe('HELP')
  })

  it('reproduce el ejemplo 3×3 con clave GYBNQKURP', () => {
    const key = matrixFromWord('GYBNQKURP', 3, ALPHABET_26)!
    expect(hill('ACT', key, ALPHABET_26, 'encrypt').output).toBe('POH')
    expect(hill('POH', key, ALPHABET_26, 'decrypt').output).toBe('ACT')
  })

  it('rechaza matrices sin inversa', () => {
    const singular = [
      [2, 4],
      [1, 2],
    ]
    expect(inverse(singular, 26)).toBeNull()
    expect(hill('HOLA', singular, ALPHABET_26, 'encrypt').output).toBe('')
  })
})
