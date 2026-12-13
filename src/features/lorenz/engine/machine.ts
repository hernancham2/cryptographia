/** Motor puro de la Lorenz SZ40/42: C = P ⊕ χ ⊕ ψ. */

export type Model = 'practice' | 'sz40'
export type Group = 'chi' | 'psi' | 'mu'

/** Levas de una rueda: 1 activa, 0 inactiva. */
export type Wheel = number[]

export interface Wheels {
  /** Cinco ruedas, una por impulso. Avanzan con cada carácter. */
  chi: Wheel[]
  /** Cinco ruedas. Avanzan solo cuando lo indica el motor. */
  psi: Wheel[]
  /**
   * SZ40: [μ61, μ37]. μ61 avanza siempre; μ37 avanza si μ61 está activa, y las ψ
   * avanzan si μ37 está activa. El modelo de la práctica solo tiene una rueda motora.
   */
  mu: Wheel[]
}

export interface Positions {
  chi: number[]
  psi: number[]
  mu: number[]
}

export interface Step {
  input: number
  chi: number
  psi: number
  key: number
  output: number
  /** Posiciones usadas para este carácter. */
  positions: Positions
  psiMoves: boolean
  /** Solo en SZ40: si μ37 avanza tras este carácter. */
  mu37Moves: boolean
}

const code = (wheels: Wheel[], positions: number[]) =>
  wheels.reduce((acc, wheel, i) => acc | (wheel[positions[i]] << i), 0)

const advance = (wheels: Wheel[], positions: number[]) =>
  positions.map((p, i) => (p + 1) % wheels[i].length)

/** Cifrar y descifrar son la misma operación, partiendo de las mismas posiciones. */
export function run(codes: number[], wheels: Wheels, start: Positions): Step[] {
  let positions = start
  return codes.map((input) => {
    const chi = code(wheels.chi, positions.chi)
    const psi = code(wheels.psi, positions.psi)
    const last = wheels.mu.length - 1
    const psiMoves = wheels.mu[last][positions.mu[last]] === 1
    const mu37Moves = last === 1 && wheels.mu[0][positions.mu[0]] === 1
    const step: Step = {
      input,
      chi,
      psi,
      key: chi ^ psi,
      output: input ^ chi ^ psi,
      positions,
      psiMoves,
      mu37Moves,
    }
    positions = {
      chi: advance(wheels.chi, positions.chi),
      psi: psiMoves ? advance(wheels.psi, positions.psi) : positions.psi,
      mu: positions.mu.map((p, i) =>
        i === 0 || mu37Moves ? (p + 1) % wheels.mu[i].length : p,
      ),
    }
    return step
  })
}

/** Ruedas del modelo de la práctica, escritas por posición (impulsos 1 a 5). */
const PRACTICE_CHI = ['11010', '00101', '10110', '01011', '11100']
const PRACTICE_PSI = ['10011', '01101', '11000', '01010']
const PRACTICE_MOTOR = [1, 0, 1]

/** La práctica da los 5 bits de cada posición; aquí se separan en 5 ruedas. */
const byImpulse = (rows: string[]): Wheel[] =>
  Array.from({ length: 5 }, (_, i) => rows.map((row) => Number(row[i])))

export const SIZES = {
  chi: [41, 31, 29, 26, 23],
  psi: [43, 47, 51, 53, 59],
  mu: [61, 37],
}

/** Generador con semilla (mulberry32): las mismas levas en servidor y cliente. */
function random(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Levas de ejemplo para el SZ40; no son las usadas en la guerra. */
export function createWheels(model: Model, seed = 1941): Wheels {
  if (model === 'practice') {
    return {
      chi: byImpulse(PRACTICE_CHI),
      psi: byImpulse(PRACTICE_PSI),
      mu: [[...PRACTICE_MOTOR]],
    }
  }
  const next = random(seed)
  const wheel = (size: number): Wheel =>
    Array.from({ length: size }, () => (next() < 0.5 ? 1 : 0))
  return {
    chi: SIZES.chi.map(wheel),
    psi: SIZES.psi.map(wheel),
    mu: SIZES.mu.map(wheel),
  }
}

export const startPositions = (wheels: Wheels): Positions => ({
  chi: wheels.chi.map(() => 0),
  psi: wheels.psi.map(() => 0),
  mu: wheels.mu.map(() => 0),
})
