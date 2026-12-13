import { createCipheriv, randomBytes } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import {
  avalanche,
  bitsToHex,
  bytesToBits,
  hexToBytes,
  keySchedule,
  processBlocks,
  selectKey,
} from './des'
import { runDes } from './run'
import type { DesInput } from './run'

const KEY = '133457799BBCDFF1'
const base: DesInput = {
  mode: 'encrypt',
  keys: [KEY],
  keyFormat: 'hex',
  message: '0123456789ABCDEF',
  format: 'hex',
  chaining: 'ecb',
  iv: '',
}

/** 3DES con las tres claves iguales equivale a DES y sirve de referencia externa. */
function reference(key: Uint8Array, data: Uint8Array | string) {
  const cipher = createCipheriv('des-ede3-ecb', Buffer.concat([key, key, key]), null)
  return Buffer.concat([cipher.update(Buffer.from(data)), cipher.final()])
    .toString('hex')
    .toUpperCase()
}

describe('DES', () => {
  it('genera la primera subclave del ejemplo clásico', () => {
    const [first] = keySchedule(hexToBytes(KEY)!)
    expect(first.k.join('')).toBe('000110110000001011101111111111000111000001110010')
  })

  it('cifra y descifra el vector clásico', () => {
    expect(runDes(base).output).toBe('85E813540F0AB405')
    const back = runDes({ ...base, mode: 'decrypt', message: '85E813540F0AB405' })
    expect(back.output).toBe('0123456789ABCDEF')
  })

  it('traza las 16 rondas y usa las subclaves al revés al descifrar', () => {
    const rounds = runDes({ ...base, mode: 'decrypt' }).blocks[0].steps[0].rounds
    expect(rounds.map((r) => r.keyIndex)).toEqual(
      Array.from({ length: 16 }, (_, i) => 16 - i),
    )
  })

  it('coincide con la implementación de Node en bloques aleatorios', () => {
    for (let i = 0; i < 50; i++) {
      const key = new Uint8Array(randomBytes(8))
      const data = new Uint8Array(randomBytes(8))
      const [block] = processBlocks(data, [keySchedule(key)], 'encrypt')
      expect(bitsToHex(block.output)).toBe(reference(key, data).slice(0, 16))
    }
  })

  it('cifra texto UTF-8 con relleno PKCS#7 y lo recupera', () => {
    const message = 'Atención: el año que viene 🔐'
    const text = { ...base, message, format: 'text' as const }
    const { output } = runDes(text)
    expect(output).toBe(reference(hexToBytes(KEY)!, message))
    expect(runDes({ ...text, mode: 'decrypt', message: output }).output).toBe(message)
  })

  it('parte la clave en C0 y D0 con PC-1', () => {
    const { c0, d0 } = selectKey(hexToBytes(KEY)!)
    expect(c0.join('')).toBe('1111000011001100101010101111')
    expect(d0.join('')).toBe('0101010101100110011110001111')
  })

  it('encadena en CBC igual que la implementación de Node, ida y vuelta', () => {
    const iv = '1234567890ABCDEF'
    const message = 'Tres bloques iguales: AAAAAAAAAAAAAAAA'
    const key = hexToBytes(KEY)!
    const cipher = createCipheriv(
      'des-ede3-cbc',
      Buffer.concat([key, key, key]),
      hexToBytes(iv)!,
    )
    const expected = Buffer.concat([cipher.update(message, 'utf8'), cipher.final()])
    const cbc: DesInput = { ...base, message, format: 'text', chaining: 'cbc', iv }
    const { output } = runDes(cbc)
    expect(output).toBe(expected.toString('hex').toUpperCase())
    expect(runDes({ ...cbc, mode: 'decrypt', message: output }).output).toBe(message)
  })

  it('mide el efecto avalancha e ignora los bits de paridad de la clave', () => {
    const key = hexToBytes(KEY)!
    const block = bytesToBits(hexToBytes('0123456789ABCDEF')!)
    const changed = avalanche(block, [key], 'block', 1, 'encrypt')
    expect(changed.distances).toHaveLength(17)
    expect(changed.distances[0]).toBe(1)
    expect(changed.distances[16]).toBeGreaterThan(20)
    const parity = avalanche(block, [key], 'key', 8, 'encrypt')
    expect(parity.distances.every((d) => d === 0)).toBe(true)
  })

  it('informa de entradas no válidas', () => {
    expect(runDes({ ...base, chaining: 'cbc', iv: '12' }).ivError).toBeDefined()
    expect(runDes({ ...base, keys: ['1234'] }).keyError).toBeDefined()
    expect(runDes({ ...base, keyFormat: 'text', keys: ['corta'] }).keyError).toBeDefined()
    expect(runDes({ ...base, message: 'ABC' }).error).toBeDefined()
    expect(runDes({ ...base, message: 'ZZ' }).error).toBeDefined()
  })
})
