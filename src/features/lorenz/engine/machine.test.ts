import { describe, expect, it } from 'vitest'
import {
  SYMBOLS,
  bitsToCode,
  codeToBits,
  decodeText,
  encodeText,
  parseSymbols,
} from './baudot'
import { SIZES, createWheels, run, startPositions } from './machine'

const symbols = (codes: number[]) => codes.map((c) => SYMBOLS[c]).join('')

describe('Lorenz: modelo de la práctica', () => {
  const wheels = createWheels('practice')
  const start = startPositions(wheels)
  const steps = run(encodeText('HOLAMUNDO').codes, wheels, start)

  it('cifra HOLAMUNDO como IGDGZIELH', () => {
    expect(symbols(steps.map((s) => s.output))).toBe('IGDGZIELH')
  })

  it('mueve las ruedas como la tabla de la práctica', () => {
    expect(steps.map((s) => s.positions.chi[0])).toEqual([0, 1, 2, 3, 4, 0, 1, 2, 3])
    expect(steps.map((s) => s.positions.psi[0])).toEqual([0, 1, 1, 2, 3, 3, 0, 1, 1])
  })

  it('escribe los bits en el orden de los impulsos', () => {
    expect(codeToBits(encodeText('H').codes[0]).join('')).toBe('00101')
    expect(codeToBits(steps[0].key).join('')).toBe('01001')
    expect(bitsToCode([0, 0, 1, 0, 1])).toBe(0x14)
  })

  it('descifra con la misma operación', () => {
    const back = run(parseSymbols('IGDGZ IELH').codes, wheels, start)
    expect(decodeText(back.map((s) => s.output))).toBe('HOLAMUNDO')
  })
})

describe('Lorenz: SZ40', () => {
  const wheels = createWheels('sz40')
  const start = startPositions(wheels)

  it('usa los tamaños reales de las 12 ruedas', () => {
    expect([...wheels.chi, ...wheels.psi, ...wheels.mu].map((w) => w.length)).toEqual([
      ...SIZES.chi,
      ...SIZES.psi,
      ...SIZES.mu,
    ])
  })

  it('avanza χ y μ61 siempre, y μ37 y ψ solo cuando toca', () => {
    const steps = run(
      Array.from({ length: 200 }, () => 0),
      wheels,
      start,
    )
    for (let i = 1; i < steps.length; i++) {
      const before = steps[i - 1]
      const now = steps[i].positions
      expect(now.chi[0]).toBe((before.positions.chi[0] + 1) % 41)
      expect(now.mu[0]).toBe((before.positions.mu[0] + 1) % 61)
      expect(now.mu[1] !== before.positions.mu[1]).toBe(before.mu37Moves)
      expect(now.psi[0] !== before.positions.psi[0]).toBe(before.psiMoves)
      expect(before.mu37Moves).toBe(wheels.mu[0][before.positions.mu[0]] === 1)
      expect(before.psiMoves).toBe(wheels.mu[1][before.positions.mu[1]] === 1)
    }
  })

  it('recupera un mensaje con cifras y signos', () => {
    const message = 'ATAQUE A LAS 05:30, SECTOR 7.'
    const cipher = symbols(
      run(encodeText(message).codes, wheels, start).map((s) => s.output),
    )
    const back = run(parseSymbols(cipher).codes, wheels, start)
    expect(decodeText(back.map((s) => s.output))).toBe(message)
  })

  it('tiene 32 símbolos distintos y cuenta lo que no puede codificar', () => {
    expect(new Set(SYMBOLS).size).toBe(32)
    expect(encodeText('a@b').ignored).toBe(1)
    expect(parseSymbols('AB*').ignored).toBe(1)
  })
})
