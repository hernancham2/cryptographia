/** Une los campos de texto de la interfaz con el motor. */
import {
  BLOCK_BYTES,
  bitsToBytes,
  bytesToHex,
  hexToBytes,
  keySchedule,
  pad,
  processBlocks,
  unpad,
} from './des'
import type { ChainedBlock, Mode, Subkey } from './des'

/** Formato de la clave y del texto en claro. El texto cifrado siempre es hexadecimal. */
export type Format = 'text' | 'hex'

export type Chaining = 'ecb' | 'cbc'

export const MAX_INPUT = 256

export interface DesInput {
  mode: Mode
  /** Una clave para DES; K1, K2 y K3 para Triple DES. */
  keys: string[]
  keyFormat: Format
  message: string
  format: Format
  chaining: Chaining
  /** Vector de inicialización en hexadecimal; solo se usa en CBC. */
  iv: string
}

export interface DesResult {
  output: string
  blocks: ChainedBlock[]
  /** Subclaves de cada clave. */
  subkeys: Subkey[][]
  keyBytes: Uint8Array[]
  keyError?: string
  ivError?: string
  error?: string
}

function parseKey(key: string, format: Format): Uint8Array | string {
  if (format === 'hex') {
    const bytes = hexToBytes(key)
    return bytes?.length === BLOCK_BYTES ? bytes : 'Escribe 16 dígitos hexadecimales.'
  }
  const bytes = new TextEncoder().encode(key)
  return bytes.length === BLOCK_BYTES
    ? bytes
    : `La clave debe ocupar 8 bytes (ahora ${bytes.length}).`
}

export function runDes(input: DesInput): DesResult {
  const { mode, keys, keyFormat, message, format, chaining } = input
  const empty: DesResult = { output: '', blocks: [], subkeys: [], keyBytes: [] }
  const keyBytes: Uint8Array[] = []
  for (const [i, key] of keys.entries()) {
    const parsed = parseKey(key, keyFormat)
    if (typeof parsed === 'string') {
      return { ...empty, keyError: keys.length > 1 ? `K${i + 1}: ${parsed}` : parsed }
    }
    keyBytes.push(parsed)
  }
  const subkeys = keyBytes.map(keySchedule)
  const ready: DesResult = { ...empty, subkeys, keyBytes }
  const fail = (error: string): DesResult => ({ ...ready, error })
  let iv: Uint8Array | undefined
  if (chaining === 'cbc') {
    const bytes = hexToBytes(input.iv)
    if (bytes?.length !== BLOCK_BYTES) {
      return { ...ready, ivError: 'El IV son 16 dígitos hexadecimales.' }
    }
    iv = bytes
  }
  if (!message) return ready

  let data: Uint8Array
  if (mode === 'encrypt' && format === 'text') {
    data = pad(new TextEncoder().encode(message))
  } else {
    const bytes = hexToBytes(message)
    if (!bytes || bytes.length % BLOCK_BYTES !== 0) {
      return fail('El hexadecimal debe formar bloques completos de 16 dígitos.')
    }
    data = bytes
  }

  const blocks = processBlocks(data, subkeys, mode, iv)
  const out = Uint8Array.from(blocks.flatMap((b) => Array.from(bitsToBytes(b.result))))
  const done = { ...ready, blocks }
  if (mode === 'encrypt' || format === 'hex') {
    return { ...done, output: bytesToHex(out) }
  }

  const plain = unpad(out)
  const badPlain =
    'No sale un texto legible: revisa la clave, el modo o mira el resultado en Hex.'
  if (!plain) return { ...done, error: badPlain }
  try {
    const output = new TextDecoder('utf-8', { fatal: true }).decode(plain)
    return { ...done, output }
  } catch {
    return { ...done, error: badPlain }
  }
}
