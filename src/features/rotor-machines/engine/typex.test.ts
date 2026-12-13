import { describe, expect, it } from 'vitest'
import { ALPHABET, REFLECTORS, ROTORS } from './data'
import {
  advance,
  defaultConfig,
  directedPlugboardMap,
  encryptText,
  encryptTrace,
  reflectorPairsOf,
  reflectorWiringFromPairs,
  rotorNotches,
} from './machine'

const typex = () => defaultConfig('TYPEX')

describe('datos del Typex', () => {
  it('cada cableado es una permutación del alfabeto', () => {
    for (const id of ['T-I', 'T-II', 'T-III', 'E-I', 'E-II'] as const) {
      expect([...ROTORS[id].wiring].toSorted().join('')).toBe(ALPHABET)
    }
  })

  it('el reflector B es una involución sin puntos fijos', () => {
    const w = [...REFLECTORS.B.wiring].map((c) => ALPHABET.indexOf(c))
    w.forEach((v, i) => {
      expect(v).not.toBe(i)
      expect(w[v]).toBe(i)
    })
  })

  it('solo los rotores II y III tienen muescas (cinco cada uno)', () => {
    expect(rotorNotches('T-I')).toEqual([])
    expect(rotorNotches('T-II')).toEqual([0, 1, 7, 13, 19])
    expect(rotorNotches('T-III')).toEqual([2, 5, 9, 14, 20])
  })
})

describe('Typex', () => {
  it('es recíproco y ninguna letra se cifra como sí misma', () => {
    const cfg = { ...typex(), positions: [3, 9, 20, 0, 0] }
    const plain = 'ELTYPEXFUEUSADOPORLOSBRITANICOSENLASEGUNDAGUERRAMUNDIAL'
    const cipher = encryptText(cfg, plain)
    expect(encryptText(cfg, cipher)).toBe(plain)
    expect([...cipher].some((c, i) => c === plain[i])).toBe(false)
  })

  it('la traza incluye el plugboard y termina con la salida impresa: 2n + 5 pasos', () => {
    const [t] = encryptTrace(typex(), 'A')
    expect(t.steps).toHaveLength(15)
    expect(t.steps[1]).toMatchObject({ kind: 'plugboard-in', directed: true })
    expect(t.steps.at(-1)).toMatchObject({ kind: 'lamp', label: 'Salida impresa' })
  })

  it('los estatores nunca avanzan y el rotor III avanza en cada pulsación', () => {
    const traces = encryptTrace(typex(), 'ABCDEFGHIJ')
    for (const t of traces) {
      expect(t.stepped.slice(3)).toEqual([false, false])
      expect(t.stepped[2]).toBe(true)
      expect(t.positions.slice(3)).toEqual([0, 0])
    }
  })

  it('una muesca del rotor III hace avanzar al rotor II', () => {
    // Rotor III (índice 2) en C, una de sus muescas: el rotor II (índice 1) avanza.
    const notches = [
      rotorNotches('T-I'),
      rotorNotches('T-II'),
      rotorNotches('T-III'),
      [],
      [],
    ]
    const r = advance([0, 3, 2, 0, 0], (slot) => notches[slot], 2, false)
    expect(r.stepped).toEqual([false, true, true, false, false])
  })

  it('acarreo: el rotor I avanza solo si el III y el II están en muesca a la vez', () => {
    const notches = [
      rotorNotches('T-I'),
      rotorNotches('T-II'),
      rotorNotches('T-III'),
      [],
      [],
    ]
    const at = (p: number[]) => advance(p, (slot) => notches[slot], 2, false).stepped
    // II en muesca (A) pero III fuera de las suyas: no avanza ni el II ni el I.
    expect(at([0, 0, 0, 0, 0])).toEqual([false, false, true, false, false])
    // III en muesca (C) y II fuera de las suyas: solo avanza el II.
    expect(at([0, 3, 2, 0, 0])).toEqual([false, true, true, false, false])
    // III en muesca (C) y II en muesca (A): avanzan los tres.
    expect(at([0, 0, 2, 0, 0])).toEqual([true, true, true, false, false])
  })

  it('la cascada sigue la secuencia: III llega a una muesca, luego se mueve el II', () => {
    // Con III en A, B, C: al pulsar con III en C (muesca) avanza el II.
    const traces = encryptTrace({ ...typex(), positions: [0, 3, 1, 0, 0] }, 'AAAA')
    expect(traces.map((t) => t.stepped[1])).toEqual([false, true, false, false])
  })

  it('el estado inicial A A A solo mueve el rotor III', () => {
    const [t] = encryptTrace(typex(), 'A')
    expect(t.positions.slice(0, 3)).toEqual([0, 0, 1])
  })
})

describe('plugboard del Typex', () => {
  const plugs: [string, string][] = [
    ['A', 'C'],
    ['B', 'D'],
    ['C', 'E'],
  ]

  it('es una permutación de un solo sentido, no recíproca', () => {
    const { forward, backward } = directedPlugboardMap(plugs)
    expect(forward.toSorted((x, y) => x - y)).toEqual(
      Array.from({ length: 26 }, (_, i) => i),
    )
    expect(forward[0]).toBe(2) // A → C
    expect(forward[2]).toBe(4) // C → E, no C → A
    expect(backward[forward[0]]).toBe(0)
  })

  it('el mensaje se descifra con la misma configuración', () => {
    const cfg = { ...typex(), positions: [4, 11, 7, 0, 0], plugboard: plugs }
    const plain = 'ATAQUEALAMANECERPORELFLANCOIZQUIERDO'
    const cipher = encryptText(cfg, plain)
    expect(encryptText(cfg, cipher)).toBe(plain)
    expect(cipher).not.toBe(encryptText({ ...cfg, plugboard: [] }, plain))
  })

  it('en la traza el camino de vuelta usa los cables al revés', () => {
    const cfg = { ...typex(), plugboard: plugs }
    const [t] = encryptTrace(cfg, 'A')
    expect(t.steps[1]).toMatchObject({ from: 0, to: 2 })
    const out = t.steps.find((s) => s.kind === 'plugboard-out')!
    expect(directedPlugboardMap(plugs).forward[out.to]).toBe(out.from)
  })
})

describe('reflector reconfigurable del Typex', () => {
  const b = reflectorPairsOf(REFLECTORS.B.wiring)

  it('el reflector B tiene trece cordones y se reconstruye igual', () => {
    expect(b).toHaveLength(13)
    expect(reflectorWiringFromPairs(b)).toBe(REFLECTORS.B.wiring)
  })

  it('rechaza cordones que no cubren cada letra una sola vez', () => {
    expect(reflectorWiringFromPairs(b.slice(1))).toBeNull()
    expect(reflectorWiringFromPairs([...b.slice(1), ['A', 'A']])).toBeNull()
  })

  it('un reflector distinto cambia el cifrado y sigue siendo recíproco', () => {
    // intercambia las parejas de las dos primeras filas del reflector B
    const [[a1, b1], [a2, b2], ...rest] = b
    const custom: [string, string][] = [[a1, a2], [b1, b2], ...rest]
    const cfg = { ...typex(), positions: [2, 7, 11, 0, 0], reflectorPairs: custom }
    const plain = 'REFLECTORPERSONALIZADODELTYPEX'
    const cipher = encryptText(cfg, plain)
    expect(cipher).not.toBe(encryptText({ ...cfg, reflectorPairs: b }, plain))
    expect(encryptText(cfg, cipher)).toBe(plain)
    expect(
      encryptTrace(cfg, 'A')[0].steps.some((s) => s.label === 'Reflector personalizado'),
    ).toBe(true)
  })
})
