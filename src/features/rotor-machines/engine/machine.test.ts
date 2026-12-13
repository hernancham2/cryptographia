import { describe, expect, it } from 'vitest'
import {
  advance,
  defaultConfig,
  encryptText,
  encryptTrace,
  normalizeText,
} from './machine'
import type { EnigmaConfig } from './machine'

const m3 = (over: Partial<EnigmaConfig> = {}): EnigmaConfig => ({
  ...defaultConfig('M3'),
  ...over,
})

const notches = (slot: number) => [[16], [4], [21]][slot]

describe('enigma M3', () => {
  it('cifra AAAAA como BDZGO con la configuración básica (I II III, UKW B, AAA)', () => {
    expect(encryptText(m3(), 'AAAAA')).toBe('BDZGO')
  })

  it('es recíproca con anillos, posiciones y plugboard', () => {
    const cfg = m3({
      positions: [3, 9, 20],
      rings: [1, 5, 11],
      plugboard: [
        ['A', 'Z'],
        ['B', 'Y'],
        ['Q', 'M'],
      ],
    })
    const msg = 'ELMENSAJESECRETOPARAELCOMANDOALTO'
    expect(encryptText(cfg, encryptText(cfg, msg))).toBe(msg)
  })

  it('nunca cifra una letra como sí misma', () => {
    expect(encryptText(m3(), 'A'.repeat(200))).not.toContain('A')
  })

  it('aplica el plugboard', () => {
    expect(encryptText(m3({ plugboard: [['A', 'Q']] }), 'AAAAA')).not.toBe('BDZGO')
  })

  it('ignora pares de plugboard inválidos', () => {
    const bad = m3({
      plugboard: [
        ['A', 'A'],
        ['B', 'C'],
        ['C', 'D'],
      ],
    })
    const good = m3({ plugboard: [['B', 'C']] })
    expect(encryptText(bad, 'HOLAMUNDO')).toBe(encryptText(good, 'HOLAMUNDO'))
  })

  it('produce el doble paso del rotor central (ADU -> ADV -> AEW -> BFX)', () => {
    let positions = [0, 3, 20]
    const seq: number[][] = []
    for (let i = 0; i < 3; i++) {
      positions = advance(positions, notches).positions
      seq.push(positions)
    }
    expect(seq).toEqual([
      [0, 3, 21],
      [0, 4, 22],
      [1, 5, 23],
    ])
  })

  it('el anillo desplaza el cableado interno', () => {
    expect(encryptText(m3({ rings: [0, 0, 1] }), 'A')).not.toBe('B')
  })
})

describe('enigma M4', () => {
  it('Beta + B-thin en A equivale a un M3 con reflector B', () => {
    const m4 = { ...defaultConfig('M4'), rotors: ['Beta', 'I', 'II', 'III'] }
    expect(encryptText(m4, 'HOLAMUNDO')).toBe(encryptText(m3(), 'HOLAMUNDO'))
  })
})

describe('traza', () => {
  it('describe el recorrido completo de ida y vuelta', () => {
    const [t] = encryptTrace(m3(), 'A')
    expect(t.steps.map((s) => s.kind)).toEqual([
      'keyboard',
      'plugboard-in',
      'rotor-in',
      'rotor-in',
      'rotor-in',
      'reflector',
      'rotor-out',
      'rotor-out',
      'rotor-out',
      'plugboard-out',
      'lamp',
    ])
    expect(t.stepped).toEqual([false, false, true])
    expect(t.steps.at(-1)!.to).toBe(t.output.charCodeAt(0) - 65)
  })

  it('normaliza texto con acentos y símbolos', () => {
    expect(normalizeText('¡Hola, Mundo ñandú!')).toBe('HOLAMUNDONANDU')
  })
})
