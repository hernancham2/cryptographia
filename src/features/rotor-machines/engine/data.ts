export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export type ModelId = 'M3' | 'M4' | 'TYPEX'
export type RotorId = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII' | 'VIII'
export type GreekRotorId = 'Beta' | 'Gamma'
export type TypexRotorId = 'T-I' | 'T-II' | 'T-III'
export type TypexStatorId = 'E-I' | 'E-II'
export type ReflectorId = 'A' | 'B' | 'C' | 'B-thin' | 'C-thin'

export interface RotorDef {
  id: string
  wiring: string
  /** Letras en la ventana que provocan el avance del rotor siguiente (izquierda). */
  notches: string
  /** Nombre completo del componente; por defecto "Rotor <id>". */
  name?: string
  /** Texto corto para los selectores; por defecto el id. */
  short?: string
  /** Estator: cableado fijo que nunca gira ni avanza. */
  fixed?: boolean
}

export const ROTORS: Record<
  RotorId | GreekRotorId | TypexRotorId | TypexStatorId,
  RotorDef
> = {
  I: { id: 'I', wiring: 'EKMFLGDQVZNTOWYHXUSPAIBRCJ', notches: 'Q' },
  II: { id: 'II', wiring: 'AJDKSIRUXBLHWTMCQGZNPYFVOE', notches: 'E' },
  III: { id: 'III', wiring: 'BDFHJLCPRTXVZNYEIWGAKMUSQO', notches: 'V' },
  IV: { id: 'IV', wiring: 'ESOVPZJAYQUIRHXLNFTGKDCMWB', notches: 'J' },
  V: { id: 'V', wiring: 'VZBRGITYUPSDNHLXAWMJQOFECK', notches: 'Z' },
  VI: { id: 'VI', wiring: 'JPGVOUMFYQBENHZRDKASXLICTW', notches: 'ZM' },
  VII: { id: 'VII', wiring: 'NZJHGRCXMYSWBOUFAIVLPEKQDT', notches: 'ZM' },
  VIII: { id: 'VIII', wiring: 'FKQHTLXOCBJSPDZRAMEWNIUYGV', notches: 'ZM' },
  Beta: { id: 'Beta', wiring: 'LEYJVCNIXWPBQMDRTAKZGFUHOS', notches: '' },
  Gamma: { id: 'Gamma', wiring: 'FSOKANUERHMBTIYCWLQPZXVGJD', notches: '' },
  // Typex didáctico: solo los rotores II y III tienen muescas (cinco cada uno); el I no hace avanzar a nadie.
  'T-I': {
    id: 'T-I',
    name: 'Rotor I',
    short: 'I',
    wiring: 'EKMFLGDQVZNTOWYHXUSPAIBRCJ',
    notches: '',
  },
  'T-II': {
    id: 'T-II',
    name: 'Rotor II',
    short: 'II',
    wiring: 'AJDKSIRUXBLHWTMCQGZNPYFVOE',
    notches: 'ABHNT',
  },
  'T-III': {
    id: 'T-III',
    name: 'Rotor III',
    short: 'III',
    wiring: 'BDFHJLCPRTXVZNYEIWGAKMUSQO',
    notches: 'CFJOU',
  },
  'E-I': {
    id: 'E-I',
    name: 'Estator I',
    short: 'I',
    wiring: 'ESOVPZJAYQUIRHXLNFTGKDCMWB',
    notches: '',
    fixed: true,
  },
  'E-II': {
    id: 'E-II',
    name: 'Estator II',
    short: 'II',
    wiring: 'VZBRGITYUPSDNHLXAWMJQOFECK',
    notches: '',
    fixed: true,
  },
}

export const rotorName = (id: string) =>
  ROTORS[id as keyof typeof ROTORS].name ?? `Rotor ${id}`
export const rotorShort = (id: string) => ROTORS[id as keyof typeof ROTORS].short ?? id

export const REFLECTORS: Record<ReflectorId, { id: ReflectorId; wiring: string }> = {
  A: { id: 'A', wiring: 'EJMZALYXVBWFCRQUONTSPIKHGD' },
  B: { id: 'B', wiring: 'YRUHQSLDPXNGOKMIEBFZCWVJAT' },
  C: { id: 'C', wiring: 'FVPJIAOYEDRZXWGCTKUQSBNMHL' },
  'B-thin': { id: 'B-thin', wiring: 'ENKQAUYWJICOPBLMDXZVFTHRGS' },
  'C-thin': { id: 'C-thin', wiring: 'RDOBJNTKVEHMLFCWZAXGYIPSUQ' },
}

export const STANDARD_ROTORS: RotorId[] = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
]

export interface ModelDef {
  id: ModelId
  label: string
  /** Número de rotores (incluye el rotor griego del M4). */
  rotorCount: number
  reflectors: ReflectorId[]
  greek: GreekRotorId[]
  family: 'enigma' | 'typex'
  /** Ruedas fijas (estatores) al final de la lista, junto a la entrada. */
  fixedCount: number
  /** Enigma: el rotor central avanza otra vez si está en su muesca. Typex: avance en cascada. */
  doubleStep: boolean
  plugboard: boolean
  /** Enigma: cables que intercambian pares. Typex: correspondencia de un solo sentido. */
  plugboardMode: 'paired' | 'directed'
  /** Rótores móviles elegibles. */
  movable: string[]
  /** Estatores elegibles. */
  stators: string[]
}

export const MODELS: Record<ModelId, ModelDef> = {
  M3: {
    id: 'M3',
    label: 'Enigma M3 (3 rotores)',
    rotorCount: 3,
    reflectors: ['A', 'B', 'C'],
    greek: [],
    family: 'enigma',
    fixedCount: 0,
    doubleStep: true,
    plugboard: true,
    plugboardMode: 'paired',
    movable: [...STANDARD_ROTORS],
    stators: [],
  },
  M4: {
    id: 'M4',
    label: 'Enigma M4 (4 rotores)',
    rotorCount: 4,
    reflectors: ['B-thin', 'C-thin'],
    greek: ['Beta', 'Gamma'],
    family: 'enigma',
    fixedCount: 0,
    doubleStep: true,
    plugboard: true,
    plugboardMode: 'paired',
    movable: [...STANDARD_ROTORS],
    stators: [],
  },
  TYPEX: {
    id: 'TYPEX',
    label: 'Typex (3 rotores + 2 estatores)',
    rotorCount: 5,
    reflectors: ['B'],
    greek: [],
    family: 'typex',
    fixedCount: 2,
    doubleStep: false,
    plugboard: true,
    plugboardMode: 'directed',
    movable: ['T-I', 'T-II', 'T-III'],
    stators: ['E-I', 'E-II'],
  },
}
