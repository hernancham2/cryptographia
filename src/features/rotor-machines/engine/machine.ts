import { ALPHABET, MODELS, REFLECTORS, ROTORS, rotorName } from './data'
import type { ModelId, ReflectorId } from './data'

export const MAX_PLUGS = 10

export interface EnigmaConfig {
  model: ModelId
  /** Orden físico de izquierda a derecha (el último es el rotor rápido). */
  rotors: string[]
  /** Posición inicial en la ventana, 0-25, de izquierda a derecha. */
  positions: number[]
  /** Ringstellung, 0-25, de izquierda a derecha. */
  rings: number[]
  reflector: ReflectorId
  plugboard: [string, string][]
  /** Typex: cordones del reflector reconfigurable (13 parejas). Si falta, se usa `reflector`. */
  reflectorPairs?: [string, string][]
}

export type StageKind =
  | 'keyboard'
  | 'plugboard-in'
  | 'rotor-in'
  | 'reflector'
  | 'rotor-out'
  | 'plugboard-out'
  | 'lamp'

export interface SignalStep {
  kind: StageKind
  /** Índice del rotor de izquierda a derecha (solo en pasos de rotor). */
  slot?: number
  /** Plugboard de un solo sentido (Typex): la salida no es la inversa de la entrada. */
  directed?: boolean
  /** Nombre del componente, p. ej. "Rotor III". */
  label: string
  /** Letra de entrada (0-25) en el marco fijo de la máquina. */
  from: number
  /** Letra de salida (0-25) en el marco fijo de la máquina. */
  to: number
}

export interface LetterTrace {
  input: string
  output: string
  /** Posiciones tras el avance, justo antes de que la señal circule. */
  positions: number[]
  /** Rotores que avanzaron en esta pulsación (izquierda a derecha). */
  stepped: boolean[]
  steps: SignalStep[]
}

export const letterIndex = (ch: string) => ALPHABET.indexOf(ch)
export const indexLetter = (i: number) => ALPHABET[((i % 26) + 26) % 26]

const mod26 = (n: number) => ((n % 26) + 26) % 26

export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
}

export function groupBlocks(text: string, size = 5): string {
  return text.match(new RegExp(`.{1,${size}}`, 'g'))?.join(' ') ?? ''
}

/** Pares válidos (se descartan letras repetidas, vacías o iguales). */
export function validPlugPairs(pairs: [string, string][]): [string, string][] {
  const used = new Set<string>()
  const out: [string, string][] = []
  for (const [a, b] of pairs) {
    if (!a || !b || a === b || used.has(a) || used.has(b)) continue
    if (letterIndex(a) < 0 || letterIndex(b) < 0) continue
    used.add(a)
    used.add(b)
    out.push([a, b])
  }
  return out.slice(0, MAX_PLUGS)
}

/** Pares válidos del plugboard del Typex: cada letra es origen o destino a lo sumo una vez. */
export function validDirectedPairs(pairs: [string, string][]): [string, string][] {
  const from = new Set<string>()
  const to = new Set<string>()
  const out: [string, string][] = []
  for (const [a, b] of pairs) {
    if (!a || !b || a === b || from.has(a) || to.has(b)) continue
    if (letterIndex(a) < 0 || letterIndex(b) < 0) continue
    from.add(a)
    to.add(b)
    out.push([a, b])
  }
  return out.slice(0, MAX_PLUGS)
}

/**
 * Permutación del plugboard del Typex. Cada cable envía la letra `a` al contacto `b`; el resto
 * se completa con la identidad y, si un contacto quedó ocupado, con los libres en orden alfabético
 * para que siga siendo una permutación. A la vuelta la señal recorre los mismos cables al revés.
 */
export function directedPlugboardMap(pairs: [string, string][]): {
  forward: number[]
  backward: number[]
} {
  const forward = Array.from<number>({ length: 26 }).fill(-1)
  const taken = new Set<number>()
  for (const [a, b] of validDirectedPairs(pairs)) {
    forward[letterIndex(a)] = letterIndex(b)
    taken.add(letterIndex(b))
  }
  for (let i = 0; i < 26; i++) {
    if (forward[i] < 0 && !taken.has(i)) {
      forward[i] = i
      taken.add(i)
    }
  }
  const free = Array.from({ length: 26 }, (_, i) => i).filter((i) => !taken.has(i))
  for (let i = 0; i < 26; i++) if (forward[i] < 0) forward[i] = free.shift()!
  return { forward, backward: inverse(forward) }
}

/** Cordones de un reflector dado su cableado: una pareja por cada par de letras. */
export function reflectorPairsOf(wiring: string): [string, string][] {
  const out: [string, string][] = []
  for (let i = 0; i < 26; i++) {
    const j = ALPHABET.indexOf(wiring[i])
    if (i < j) out.push([ALPHABET[i], ALPHABET[j]])
  }
  return out
}

/** Cableado de un reflector a partir de sus cordones; `null` si no cubren las 26 letras una vez. */
export function reflectorWiringFromPairs(pairs: [string, string][]): string | null {
  const map = Array.from<string>({ length: 26 }).fill('')
  for (const [a, b] of pairs) {
    const i = letterIndex(a)
    const j = letterIndex(b)
    if (i < 0 || j < 0 || i === j || map[i] || map[j]) return null
    map[i] = b
    map[j] = a
  }
  return map.every(Boolean) ? map.join('') : null
}

/** Reflector en uso: el reconfigurable del Typex si es válido, o el modelo elegido. */
export function reflectorWiring(config: EnigmaConfig): string {
  const custom = config.reflectorPairs && reflectorWiringFromPairs(config.reflectorPairs)
  return custom || REFLECTORS[config.reflector].wiring
}

export function plugboardMap(pairs: [string, string][]): number[] {
  const map = Array.from({ length: 26 }, (_, i) => i)
  for (const [a, b] of validPlugPairs(pairs)) {
    map[letterIndex(a)] = letterIndex(b)
    map[letterIndex(b)] = letterIndex(a)
  }
  return map
}

function inverse(table: number[]): number[] {
  const inv = Array.from<number>({ length: 26 })
  table.forEach((v, i) => (inv[v] = i))
  return inv
}

export function rotorNotches(id: string): number[] {
  return [...ROTORS[id as keyof typeof ROTORS].notches].map(letterIndex)
}

/**
 * Avance mecánico con el doble paso del rotor central. Las últimas `fixed` ruedas
 * (estatores) nunca avanzan: el rotor rápido es el último de las móviles.
 */
export function advance(
  positions: number[],
  notchesOf: (slot: number) => number[],
  fixed = 0,
  doubleStep = true,
): { positions: number[]; stepped: boolean[] } {
  const n = positions.length - fixed
  const right = n - 1
  const mid = n - 2
  const left = n - 3
  const stepped = positions.map(() => false)
  const atNotch = (slot: number) => notchesOf(slot).includes(positions[slot])
  if (doubleStep) {
    if (atNotch(mid)) {
      stepped[mid] = true
      stepped[left] = true
    }
    if (atNotch(right)) stepped[mid] = true
  } else {
    // Acarreo: el II avanza si el III está en una muesca; el I, si el III y el II lo están.
    if (atNotch(right)) stepped[mid] = true
    if (atNotch(right) && atNotch(mid)) stepped[left] = true
  }
  stepped[right] = true
  return {
    positions: positions.map((p, i) => (stepped[i] ? mod26(p + 1) : p)),
    stepped,
  }
}

/** Cifra un texto y devuelve la traza completa de cada letra. */
export function encryptTrace(config: EnigmaConfig, text: string): LetterTrace[] {
  const n = config.rotors.length
  const model = MODELS[config.model]
  const defs = config.rotors.map((id) => {
    const forward = [...ROTORS[id as keyof typeof ROTORS].wiring].map(letterIndex)
    return {
      id,
      name: rotorName(id),
      forward,
      backward: inverse(forward),
      notches: rotorNotches(id),
    }
  })
  const wiring = reflectorWiring(config)
  const reflector = [...wiring].map(letterIndex)
  const reflectorName =
    wiring === REFLECTORS[config.reflector].wiring
      ? `Reflector ${config.reflector}`
      : 'Reflector personalizado'
  const directed = model.plugboardMode === 'directed'
  const sym = plugboardMap(directed ? [] : config.plugboard)
  const plug = directed
    ? directedPlugboardMap(config.plugboard)
    : { forward: sym, backward: sym }
  let positions = [...config.positions]
  const traces: LetterTrace[] = []

  const pass = (slot: number, signal: number, back: boolean) => {
    const shift = positions[slot] - config.rings[slot]
    const table = back ? defs[slot].backward : defs[slot].forward
    return mod26(table[mod26(signal + shift)] - shift)
  }

  for (const ch of text) {
    const input = letterIndex(ch)
    if (input < 0) continue
    const adv = advance(
      positions,
      (slot) => defs[slot].notches,
      model.fixedCount,
      model.doubleStep,
    )
    positions = adv.positions

    const steps: SignalStep[] = [
      { kind: 'keyboard', label: 'Teclado', from: input, to: input },
    ]
    let c = plug.forward[input]
    if (model.plugboard) {
      steps.push({
        kind: 'plugboard-in',
        label: 'Plugboard',
        from: input,
        to: c,
        directed,
      })
    }

    for (let slot = n - 1; slot >= 0; slot--) {
      const out = pass(slot, c, false)
      steps.push({ kind: 'rotor-in', slot, label: defs[slot].name, from: c, to: out })
      c = out
    }
    const reflected = reflector[c]
    steps.push({ kind: 'reflector', label: reflectorName, from: c, to: reflected })
    c = reflected
    for (let slot = 0; slot < n; slot++) {
      const out = pass(slot, c, true)
      steps.push({ kind: 'rotor-out', slot, label: defs[slot].name, from: c, to: out })
      c = out
    }
    const lit = plug.backward[c]
    if (model.plugboard) {
      steps.push({
        kind: 'plugboard-out',
        label: 'Plugboard',
        from: c,
        to: lit,
        directed,
      })
    }
    steps.push({
      kind: 'lamp',
      label: model.family === 'enigma' ? 'Lámpara' : 'Salida impresa',
      from: lit,
      to: lit,
    })

    traces.push({
      input: ch,
      output: indexLetter(lit),
      positions: [...positions],
      stepped: adv.stepped,
      steps,
    })
  }
  return traces
}

export function encryptText(config: EnigmaConfig, text: string): string {
  return encryptTrace(config, text)
    .map((t) => t.output)
    .join('')
}

const DEFAULT_ROTORS: Record<ModelId, string[]> = {
  M3: ['I', 'II', 'III'],
  M4: ['Beta', 'I', 'II', 'III'],
  // izquierda → derecha: reflector · rotores I, II, III · estatores II, I · teclado
  TYPEX: ['T-I', 'T-II', 'T-III', 'E-II', 'E-I'],
}

export function defaultConfig(model: ModelId = 'M3'): EnigmaConfig {
  const m = MODELS[model]
  return {
    model,
    rotors: DEFAULT_ROTORS[model],
    positions: Array.from({ length: m.rotorCount }, () => 0),
    rings: Array.from({ length: m.rotorCount }, () => 0),
    reflector: m.reflectors[model === 'M3' ? 1 : 0],
    plugboard: [],
    reflectorPairs: model === 'TYPEX' ? reflectorPairsOf(REFLECTORS.B.wiring) : undefined,
  }
}
