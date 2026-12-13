import { describe, expect, it } from 'vitest'
import { ALPHABET_26, ALPHABET_27 } from '@/lib/alphabet'
import { INNER, OUTER, alberti } from './alberti'
import { keyFor, randomLetters, vernamBits, vernamLetters } from './vernam'
import { vigenere } from './vigenere'

describe('Vigenère', () => {
  it('reproduce el ejemplo clásico', () => {
    const { output } = vigenere('ATTACKATDAWN', 'LEMON', ALPHABET_26, 'encrypt')
    expect(output).toBe('LXFOPVEFRNHR')
  })

  it('los espacios no consumen clave y descifrar recupera el texto', () => {
    const cipher = vigenere('El niño, ya!', 'SOL', ALPHABET_27, 'encrypt').output
    expect(vigenere(cipher, 'SOL', ALPHABET_27, 'decrypt').output).toBe('EL NIÑO, YA!')
  })
})

describe('Vernam', () => {
  it('suma la clave letra a letra y avisa si es corta', () => {
    expect(vernamLetters('HELLO', 'XMCKL', 'encrypt').output).toBe('EQNVZ')
    expect(vernamLetters('EQNVZ', 'XMCKL', 'decrypt').output).toBe('HELLO')
    expect(vernamLetters('HELLO', 'XM', 'encrypt').missing).toBe(3)
  })

  it('en bits es su propia inversa', () => {
    const cipher = vernamBits('Sí, señor', '0F'.repeat(20), 'encrypt').output
    expect(vernamBits(cipher, '0F'.repeat(20), 'decrypt').output).toBe('Sí, señor')
  })

  it('hay una clave para que el criptograma diga cualquier cosa', () => {
    const key = keyFor('EQNVZ', 'ADIOS')
    expect(vernamLetters('EQNVZ', key, 'decrypt').output).toBe('ADIOS')
  })

  it('genera claves del tamaño pedido', () => {
    expect(randomLetters(40)).toMatch(/^[A-Z]{40}$/)
  })
})

describe('Alberti', () => {
  const settings = { key: 'BMQ', index: 'g', period: 4 }

  it('los dos anillos tienen 24 signos sin repetir', () => {
    expect(new Set(OUTER).size).toBe(24)
    expect(new Set(INNER).size).toBe(24)
  })

  it('anota la mayúscula en cada giro y se descifra solo con la letra índice', () => {
    const cipher = alberti('ATACAR AL ALBA', settings, 'encrypt').output
    expect(cipher.match(/[A-Z]/g)).toEqual(['B', 'M', 'Q'])
    const plain = alberti(cipher, { ...settings, key: '' }, 'decrypt').output
    expect(plain).toBe('ATACARALALBA')
  })

  it('con la índice bajo la A, la A se cifra como la índice', () => {
    const { output } = alberti('A', { key: 'A', index: 'g', period: 4 }, 'encrypt')
    expect(output).toBe('Ag')
  })
})
