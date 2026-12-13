import { describe, expect, it } from 'vitest'
import { modInverse, validMultipliers } from '@/lib/modular'
import { ALPHABET_26, ALPHABET_27, normalize } from '@/lib/alphabet'
import { transform } from './substitution'
import type { Key } from './substitution'

const run = (text: string, key: Key, alphabet = ALPHABET_26) =>
  transform(text, key, alphabet, 'encrypt').output

describe('normalize', () => {
  it('quita tildes y conserva la Ñ solo si el alfabeto la tiene', () => {
    expect(normalize('Añorá', ALPHABET_27)).toBe('AÑORA')
    expect(normalize('Añorá', ALPHABET_26)).toBe('ANORA')
  })
})

describe('sustitución aritmética', () => {
  it('Atbash invierte el alfabeto', () => {
    expect(run('abc xyz', { method: 'atbash' })).toBe('ZYX CBA')
  })

  it('César desplaza y da la vuelta al final', () => {
    expect(run('Hello, xyz!', { method: 'caesar', shift: 3 })).toBe('KHOOR, ABC!')
    expect(run('N', { method: 'caesar', shift: 1 }, ALPHABET_27)).toBe('Ñ')
  })

  it('Afín reproduce el ejemplo clásico (a = 5, b = 8)', () => {
    expect(run('AFFINECIPHER', { method: 'affine', a: 5, b: 8 })).toBe('IHHWVCSWFRCP')
  })

  it('descifrar recupera el mensaje con cualquier clave válida', () => {
    for (const alphabet of [ALPHABET_26, ALPHABET_27]) {
      for (const a of validMultipliers(alphabet.length)) {
        const key: Key = { method: 'affine', a, b: 7 }
        const cipher = run(alphabet, key, alphabet)
        expect(transform(cipher, key, alphabet, 'decrypt').output).toBe(alphabet)
      }
    }
  })

  it('solo admite multiplicadores con inverso', () => {
    expect(validMultipliers(26)).toHaveLength(12)
    expect(modInverse(5, 26)).toBe(21)
    expect(() => modInverse(13, 26)).toThrow()
  })
})
