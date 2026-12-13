import { describe, expect, it } from 'vitest'
import { keyColumns } from '@/lib/columnar'
import { trace, transpose } from './transpose'
import type { Spec } from './transpose'

const encrypt = (text: string, spec: Spec) => transpose(text, spec, 'encrypt').output
const decrypt = (text: string, spec: Spec) => transpose(text, spec, 'decrypt').output

const CLASSIC = 'WEAREDISCOVEREDFLEEATONCE'

describe('transposición', () => {
  it('escítala: se escribe por caras y se lee por columnas', () => {
    expect(encrypt('Ayudame ahora', { method: 'scytale', faces: 4 })).toBe('ADEOYAARUMHA')
  })

  it('rail fence reproduce el ejemplo clásico', () => {
    expect(encrypt(CLASSIC, { method: 'railfence', rails: 3 })).toBe(
      'WECRLTEERDSOEEFEAOCAIVDEN',
    )
  })

  it('columnar ordena las columnas por la clave', () => {
    expect(keyColumns('ZEBRAS').header.map((h) => h.turn)).toEqual([6, 3, 2, 4, 1, 5])
    expect(encrypt(CLASSIC, { method: 'columnar', key: 'ZEBRAS', pad: false })).toBe(
      'EVLNACDTESEAROFODEECWIREE',
    )
  })

  it('ruta en espiral desde la esquina superior izquierda', () => {
    const spec: Spec = { method: 'route', width: 3, route: 'spiral' }
    expect(encrypt('ABCDEFGHI', spec)).toBe('ABCFIHGDE')
  })

  it('interrumpida deja huecos según la clave', () => {
    expect(encrypt('ABCDEF', { method: 'interrupted', key: 'CAB' })).toBe('BDEACF')
  })

  it('todos los métodos se deshacen, con cualquier longitud', () => {
    const specs: Spec[] = [
      { method: 'scytale', faces: 5 },
      { method: 'railfence', rails: 4 },
      { method: 'columnar', key: 'CLAVE', pad: false },
      { method: 'double', key: 'PRIMERA', secondKey: 'SEGUNDA', pad: false },
      { method: 'interrupted', key: 'SECRETO' },
      { method: 'route', width: 4, route: 'spiral' },
      { method: 'route', width: 5, route: 'spiralRight' },
      { method: 'route', width: 3, route: 'snake' },
      { method: 'route', width: 6, route: 'diagonal' },
    ]
    for (const spec of specs) {
      for (const length of [1, 7, 24, 31]) {
        const plain = CLASSIC.repeat(2).slice(0, length)
        const cipher = encrypt(plain, spec)
        // Los métodos con rectángulo añaden X al final.
        expect(decrypt(cipher, spec).slice(0, length), JSON.stringify(spec)).toBe(plain)
      }
    }
  })

  it('sigue cada letra a través de las dos pasadas', () => {
    const spec: Spec = { method: 'double', key: 'AB', secondKey: 'BA', pad: true }
    const { output, stages } = transpose('CIFRAR', spec, 'encrypt')
    const [first] = trace(stages, 0)
    expect(stages[0].input[first]).toBe(output[0])
  })

  it('sin clave no produce nada', () => {
    expect(encrypt('HOLA', { method: 'columnar', key: '', pad: true })).toBe('')
  })
})
