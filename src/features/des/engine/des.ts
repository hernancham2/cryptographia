/** Motor DES puro, con la traza de cada paso para poder mostrarla. */
import { E, FP, IP, P, PC1, PC2, SBOXES, SHIFTS } from './tables'

export type Bits = number[]
export type Mode = 'encrypt' | 'decrypt'

export interface Subkey {
  shift: number
  c: Bits
  d: Bits
  k: Bits
}

export interface SBoxStep {
  input: Bits
  row: number
  column: number
  value: number
  output: Bits
}

export interface Round {
  /** Número de ronda (1–16) en el orden de ejecución. */
  n: number
  /** Índice de la subclave usada (1–16); al descifrar van al revés. */
  keyIndex: number
  left: Bits
  right: Bits
  expanded: Bits
  subkey: Bits
  mixed: Bits
  sboxes: SBoxStep[]
  substituted: Bits
  permuted: Bits
  newLeft: Bits
  newRight: Bits
}

export interface BlockTrace {
  input: Bits
  initial: Bits
  rounds: Round[]
  /** R16 seguido de L16: las mitades se intercambian antes de la permutación final. */
  preOutput: Bits
  output: Bits
}

export interface ChainedBlock {
  /** Bloque tal como llega, antes del encadenamiento. */
  data: Bits
  /** Lo que entra al cifrador (tras el XOR de CBC al cifrar). */
  input: Bits
  /** Lo que sale del cifrador (antes del XOR de CBC al descifrar). */
  output: Bits
  /** Un DES en el cifrado simple; tres en Triple DES. */
  steps: BlockTrace[]
  /** En CBC, el IV o el bloque cifrado anterior. Al cifrar se combina antes de DES. */
  previous?: Bits
  /** Bloque que sale, después del encadenamiento. */
  result: Bits
}

export const BLOCK_BYTES = 8

export const permute = (bits: Bits, table: number[]): Bits =>
  table.map((i) => bits[i - 1])
const xor = (a: Bits, b: Bits): Bits => a.map((bit, i) => bit ^ b[i])
const rotate = (bits: Bits, n: number): Bits => [...bits.slice(n), ...bits.slice(0, n)]
const toNumber = (bits: Bits) => bits.reduce((acc, bit) => (acc << 1) | bit, 0)
const fromNumber = (value: number, length: number): Bits =>
  Array.from({ length }, (_, i) => (value >> (length - 1 - i)) & 1)

export const bytesToBits = (bytes: Uint8Array): Bits =>
  Array.from(bytes).flatMap((b) => fromNumber(b, 8))

export function bitsToBytes(bits: Bits): Uint8Array {
  const out = new Uint8Array(bits.length / 8)
  for (let i = 0; i < out.length; i++) out[i] = toNumber(bits.slice(i * 8, i * 8 + 8))
  return out
}

export const bytesToHex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()

export const bitsToHex = (bits: Bits) => bytesToHex(bitsToBytes(bits))

/** Convierte hexadecimal (se admiten espacios) en bytes; `null` si no es válido. */
export function hexToBytes(hex: string): Uint8Array | null {
  const clean = hex.replace(/\s+/g, '')
  if (clean.length % 2 !== 0 || /[^0-9a-f]/i.test(clean)) return null
  return Uint8Array.from(clean.match(/../g) ?? [], (pair) => parseInt(pair, 16))
}

/** PC-1: descarta los bits de paridad y parte la clave en C0 y D0. */
export function selectKey(key: Uint8Array) {
  if (key.length !== BLOCK_BYTES) throw new Error('La clave DES tiene 8 bytes')
  const bits = bytesToBits(key)
  const selected = permute(bits, PC1)
  return { bits, selected, c0: selected.slice(0, 28), d0: selected.slice(28) }
}

/** Genera las 16 subclaves de 48 bits. Los 8 bits de paridad de la clave se descartan. */
export function keySchedule(key: Uint8Array): Subkey[] {
  let { c0: c, d0: d } = selectKey(key)
  return SHIFTS.map((shift) => {
    c = rotate(c, shift)
    d = rotate(d, shift)
    return { shift, c, d, k: permute([...c, ...d], PC2) }
  })
}

function substitute(input: Bits, box: number): SBoxStep {
  // Los bits extremos eligen la fila; los cuatro centrales, la columna.
  const row = (input[0] << 1) | input[5]
  const column = toNumber(input.slice(1, 5))
  const value = SBOXES[box][row * 16 + column]
  return { input, row, column, value, output: fromNumber(value, 4) }
}

export function processBlock(block: Bits, subkeys: Subkey[], mode: Mode): BlockTrace {
  const initial = permute(block, IP)
  let left = initial.slice(0, 32)
  let right = initial.slice(32)
  const rounds: Round[] = []
  for (let n = 1; n <= 16; n++) {
    const keyIndex = mode === 'encrypt' ? n : 17 - n
    const subkey = subkeys[keyIndex - 1].k
    const expanded = permute(right, E)
    const mixed = xor(expanded, subkey)
    const sboxes = SBOXES.map((_, i) => substitute(mixed.slice(i * 6, i * 6 + 6), i))
    const substituted = sboxes.flatMap((s) => s.output)
    const permuted = permute(substituted, P)
    const newRight = xor(left, permuted)
    rounds.push({
      n,
      keyIndex,
      left,
      right,
      expanded,
      subkey,
      mixed,
      sboxes,
      substituted,
      permuted,
      newLeft: right,
      newRight,
    })
    left = right
    right = newRight
  }
  const preOutput = [...right, ...left]
  return { input: block, initial, rounds, preOutput, output: permute(preOutput, FP) }
}

/** Relleno PKCS#7: siempre añade entre 1 y 8 bytes. */
export function pad(bytes: Uint8Array): Uint8Array {
  const n = BLOCK_BYTES - (bytes.length % BLOCK_BYTES)
  const out = new Uint8Array(bytes.length + n).fill(n)
  out.set(bytes)
  return out
}

export function unpad(bytes: Uint8Array): Uint8Array | null {
  const n = bytes[bytes.length - 1]
  if (!n || n > BLOCK_BYTES || n > bytes.length) return null
  if (bytes.slice(-n).some((b) => b !== n)) return null
  return bytes.slice(0, -n)
}

export interface Operation {
  mode: Mode
  /** Índice de la clave que usa (0 = K1). */
  key: number
}

/**
 * Operaciones DES de un bloque. Con una clave es DES; con tres, Triple DES en EDE:
 * cifrar es E(K1), D(K2), E(K3) y descifrar es D(K3), E(K2), D(K1).
 */
export function operations(keys: number, mode: Mode): Operation[] {
  if (keys === 1) return [{ mode, key: 0 }]
  const inverse: Mode = mode === 'encrypt' ? 'decrypt' : 'encrypt'
  const order = mode === 'encrypt' ? [0, 1, 2] : [2, 1, 0]
  return order.map((key, i) => ({ mode: i === 1 ? inverse : mode, key }))
}

export function processCipher(block: Bits, schedules: Subkey[][], mode: Mode) {
  let current = block
  return operations(schedules.length, mode).map((op) => {
    const trace = processBlock(current, schedules[op.key], op.mode)
    current = trace.output
    return trace
  })
}

/**
 * Sin `iv` trabaja en ECB (cada bloque por separado); con `iv`, en CBC:
 * C[i] = E(M[i] ⊕ C[i-1]) y M[i] = D(C[i]) ⊕ C[i-1], con C[0] = IV.
 */
export function processBlocks(
  data: Uint8Array,
  schedules: Subkey[][],
  mode: Mode,
  iv?: Uint8Array,
): ChainedBlock[] {
  if (data.length % BLOCK_BYTES !== 0) throw new Error('Faltan bytes para un bloque')
  if (iv && iv.length !== BLOCK_BYTES) throw new Error('El IV tiene 8 bytes')
  let previous = iv && bytesToBits(iv)
  return Array.from({ length: data.length / BLOCK_BYTES }, (_, i) => {
    const block = bytesToBits(data.slice(i * BLOCK_BYTES, (i + 1) * BLOCK_BYTES))
    const encrypting = mode === 'encrypt'
    const input = previous && encrypting ? xor(block, previous) : block
    const steps = processCipher(input, schedules, mode)
    const { output } = steps[steps.length - 1]
    const result = previous && !encrypting ? xor(output, previous) : output
    const chained = { data: block, previous, input, output, result, steps }
    if (previous) previous = encrypting ? result : block
    return chained
  })
}

/** Ajusta el último bit de cada byte para que tenga un número impar de unos. */
export const oddParity = (key: Uint8Array): Uint8Array =>
  key.map((byte) => {
    const ones = fromNumber(byte >> 1, 7).filter(Boolean).length
    return (byte & 0xfe) | (ones % 2 === 0 ? 1 : 0)
  })

/** Dos claves son la misma para DES si solo difieren en los bits de paridad. */
export const sameDesKey = (a: Uint8Array, b: Uint8Array) =>
  selectKey(a).selected.join('') === selectKey(b).selected.join('')

export interface Avalanche {
  /** Bits distintos (de 64) al empezar y tras cada ronda. */
  distances: number[]
  original: Bits
  changed: Bits
  difference: Bits
}

/** L ‖ R tras la permutación inicial y tras cada ronda de todas las operaciones. */
const states = (steps: BlockTrace[]): Bits[] => [
  steps[0].initial,
  ...steps.flatMap((t) => t.rounds.map((r) => [...r.newLeft, ...r.newRight])),
]

/**
 * Invierte un bit del bloque (1–64) o de las claves (1–64 por clave, seguidas) y
 * compara los dos resultados.
 */
export function avalanche(
  block: Bits,
  keys: Uint8Array[],
  target: 'block' | 'key',
  bit: number,
  mode: Mode,
): Avalanche {
  const flip = (bits: Bits) => bits.map((b, i) => (i === bit - 1 ? b ^ 1 : b))
  const otherBlock = target === 'block' ? flip(block) : block
  let otherKeys = keys
  if (target === 'key') {
    const all = flip(keys.flatMap((key) => Array.from(bytesToBits(key))))
    otherKeys = keys.map((_, i) => bitsToBytes(all.slice(i * 64, (i + 1) * 64)))
  }
  const a = processCipher(block, keys.map(keySchedule), mode)
  const b = processCipher(otherBlock, otherKeys.map(keySchedule), mode)
  const count = (x: Bits, y: Bits) => xor(x, y).filter(Boolean).length
  const after = states(b)
  const original = a[a.length - 1].output
  const changed = b[b.length - 1].output
  return {
    distances: states(a).map((state, i) => count(state, after[i])),
    original,
    changed,
    difference: xor(original, changed),
  }
}
