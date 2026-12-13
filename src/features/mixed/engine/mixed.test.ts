import { describe, expect, it } from 'vitest'
import { adfgvx } from './adfgvx'
import { alphabetFor, delastelle } from './delastelle'
import { fourSquare } from './foursquare'
import { DELETE, NULL, buildTable, rossignol } from './rossignol'
import { chainKey, checkerboard, vic } from './vic'

const TEXT = 'ATACARALAMANECER'

describe('ADFGVX', () => {
  it('parte cada letra en dos y luego ordena por columnas', () => {
    // Con el cuadrado sin clave, A es AA y B es AD; la clave BA lee primero la segunda.
    expect(adfgvx('AB', '', 'BA', 'encrypt').output).toBe('ADAA')
  })

  it('descifra, con cifras incluidas', () => {
    const cipher = adfgvx('Ataque 1200', 'NACHT', 'CLAVE', 'encrypt').output
    expect(cipher).toMatch(/^[ADFGVX]+$/)
    expect(adfgvx(cipher, 'NACHT', 'CLAVE', 'decrypt').output).toBe('ATAQUE1200')
  })
})

describe('Delastelle', () => {
  it('bífido reproduce el ejemplo clásico', () => {
    const square = 'BGWKZQPNDSIOAXEFCLUMTHYVR'
    expect(alphabetFor(square, 2)).toBe(square)
    const settings = { keyword: square, period: 10 }
    const cipher = delastelle('FLEEATONCE', settings, 2, 'encrypt').output
    expect(cipher).toBe('UAEOLWRINS')
    expect(delastelle(cipher, settings, 2, 'decrypt').output).toBe('FLEEATONCE')
  })

  it('trífido mezcla capa, fila y columna', () => {
    const settings = { keyword: '', period: 2 }
    expect(delastelle('AD', settings, 3, 'encrypt').output).toBe('AJ')
    expect(delastelle('AJ', settings, 3, 'decrypt').output).toBe('AD')
  })

  it('se deshacen con bloques incompletos', () => {
    for (const dimension of [2, 3] as const) {
      for (const period of [2, 5, 7]) {
        const settings = { keyword: 'SECRETO', period }
        const cipher = delastelle(TEXT, settings, dimension, 'encrypt').output
        expect(delastelle(cipher, settings, dimension, 'decrypt').output).toBe(TEXT)
      }
    }
  })
})

describe('Four-Square', () => {
  it('toma las esquinas opuestas', () => {
    const settings = { first: '', second: '' }
    expect(fourSquare('HE', settings, 'encrypt').output).toBe('KC')
    expect(fourSquare('KC', settings, 'decrypt').output).toBe('HE')
  })

  it('descifra con claves y completa la letra suelta', () => {
    const settings = { first: 'EJEMPLO', second: 'CLAVE' }
    const cipher = fourSquare('SOL', settings, 'encrypt').output
    expect(fourSquare(cipher, settings, 'decrypt').output).toBe('SO LX')
  })
})

describe('VIC', () => {
  const settings = { keyword: 'MOSCU', seed: '19531', columnKey: 'SNEG' }

  it('el tablero da códigos sin ambigüedad', () => {
    const codes = [...checkerboard('MOSCU').codes.values()]
    expect(codes).toHaveLength(28)
    expect(codes.filter((c) => c.length === 1)).toHaveLength(8)
    expect(codes.every((c) => (c.length === 2) === /^[26]/.test(c))).toBe(true)
  })

  it('suma en cadena', () => {
    expect(chainKey('123', 4)).toEqual([3, 5, 6, 8])
  })

  it('descifra recuperando los espacios', () => {
    const cipher = vic('Nos vemos en el parque.', settings, 'encrypt').output
    expect(cipher).toMatch(/^[\d ]+$/)
    expect(vic(cipher, settings, 'decrypt').output).toBe('NOS VEMOS EN EL PARQUE.')
  })
})

describe('Rossignol', () => {
  it('cada número significa una sola cosa', () => {
    const codes = buildTable(7).flatMap((e) => e.codes)
    expect(new Set(codes).size).toBe(codes.length)
  })

  it('descifra pese a los nulos y los borrados', () => {
    const settings = { seed: 7, traps: true }
    const { output, groups } = rossignol(
      'El rey espera en la frontera',
      settings,
      'encrypt',
    )
    expect(groups.some((g) => g.unit === NULL)).toBe(true)
    expect(groups.some((g) => g.unit === DELETE)).toBe(true)
    expect(rossignol(output, settings, 'decrypt').output).toBe('ELREYESPERAENLAFRONTERA')
  })
})
