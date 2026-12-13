import { createCipheriv } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { bitsToHex, hexToBytes, keySchedule, oddParity, sameDesKey } from './des'
import { runDes } from './run'
import type { DesInput } from './run'

/** Datos del cálculo manual de la Práctica 12. */
const KEYS = ['0123456789ABCDEF', '23456789ABCDEF01', '456789ABCDEF0123']
const base: DesInput = {
  mode: 'encrypt',
  keys: KEYS,
  keyFormat: 'hex',
  message: '4E6F772069732074',
  format: 'hex',
  chaining: 'ecb',
  iv: '',
}

describe('Triple DES', () => {
  it('reproduce los tres pasos EDE y su camino inverso', () => {
    const encrypted = runDes(base)
    expect(encrypted.output).toBe('314F8327FA7A09A8')
    const { steps } = encrypted.blocks[0]
    expect(steps.map((s) => bitsToHex(s.output))).toEqual([
      '3FA40E8A984D4815',
      '0663D1B37C48090C',
      '314F8327FA7A09A8',
    ])
    expect(steps.map((s) => bitsToHex(s.rounds[0].newRight))).toEqual([
      'C9EFE379',
      '3C39CA41',
      'E322DEEE',
    ])
    expect(bitsToHex(keySchedule(hexToBytes(KEYS[0])!)[0].k)).toBe('0B02679B49A5')
    const back = runDes({ ...base, mode: 'decrypt', message: encrypted.output })
    expect(back.output).toBe(base.message)
  })

  it('coincide con Node en CBC con 3 y 2 claves', () => {
    const iv = '1234567890ABCDEF'
    const message = 'Mensaje de prueba para Triple DES'
    for (const keys of [KEYS, [KEYS[0], KEYS[1], KEYS[0]]]) {
      const cipher = createCipheriv(
        'des-ede3-cbc',
        hexToBytes(keys.join(''))!,
        hexToBytes(iv)!,
      )
      const expected = Buffer.concat([cipher.update(message, 'utf8'), cipher.final()])
      const input: DesInput = {
        ...base,
        keys,
        message,
        format: 'text',
        chaining: 'cbc',
        iv,
      }
      const { output } = runDes(input)
      expect(output).toBe(expected.toString('hex').toUpperCase())
      expect(runDes({ ...input, mode: 'decrypt', message: output }).output).toBe(message)
    }
  })

  it('con las tres claves iguales equivale a DES', () => {
    const single = runDes({ ...base, keys: [KEYS[0]] })
    const triple = runDes({ ...base, keys: [KEYS[0], KEYS[0], KEYS[0]] })
    expect(triple.output).toBe(single.output)
  })

  it('ajusta la paridad impar sin cambiar la clave efectiva', () => {
    const raw = hexToBytes('0022446688AACCEE')!
    const fixed = oddParity(raw)
    const ones = Array.from(fixed, (b) => b.toString(2).replaceAll('0', '').length)
    expect(ones.every((n) => n % 2 === 1)).toBe(true)
    expect(sameDesKey(raw, fixed)).toBe(true)
  })
})
