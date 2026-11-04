/** Índice de métodos de cifrado del proyecto. `to` marca los que ya tienen simulador. */

export interface Method {
  name: string
  /** Dato breve (país o época) cuando se conoce. */
  note?: string
  to?: '/enigma' | '/typex'
}

export interface MethodGroup {
  title?: string
  items: Method[]
}

export interface Category {
  id: string
  numeral: string
  title: string
  blurb: string
  groups: MethodGroup[]
}

export const CATEGORIES: Category[] = [
  {
    id: 'sustitucion',
    numeral: 'I',
    title: 'Cifrados de sustitución',
    blurb: 'Cada letra del mensaje se reemplaza por otra según una regla.',
    groups: [
      {
        title: 'Sustitución monoalfabética',
        items: [
          { name: 'Cifrado Atbash' },
          { name: 'Cifrado de Julio César' },
          { name: 'Cifrado Afín' },
          { name: 'Cifrado de Napoleón / Francmasón' },
          { name: 'Cifrado de Roger Bacon' },
          { name: 'Cifrado de Geoffrey Chaucer' },
        ],
      },
      {
        title: 'Sustitución polialfabética',
        items: [
          { name: 'Cifrado de Blaise de Vigenère' },
          { name: 'Cifrado de Vernam', note: 'One Time Pad clásico' },
          { name: 'Cifrado de Leon Battista Alberti' },
        ],
      },
      {
        title: 'Sustitución poligráfica',
        items: [
          { name: 'Cifrado de Hill' },
          { name: 'Cifrado de Polibio', note: 'Cuadrado de Polibio' },
          { name: 'Cifrado de Playfair', note: 'Barón Lyon Playfair' },
        ],
      },
    ],
  },
  {
    id: 'transposicion',
    numeral: 'II',
    title: 'Cifrados de transposición',
    blurb: 'Las letras conservan su identidad, pero cambian de lugar.',
    groups: [
      {
        items: [
          { name: 'Escítala espartana' },
          { name: 'Transposición columnar simple' },
          { name: 'Transposición columnar doble' },
          { name: 'Transposición por ruta', note: 'Route Cipher' },
          { name: 'Transposición por interrupción', note: 'Interrupted Transposition' },
          { name: 'Rail Fence', note: 'Zig-Zag' },
        ],
      },
    ],
  },
  {
    id: 'mixtos',
    numeral: 'III',
    title: 'Cifrados compuestos o mixtos',
    blurb: 'Combinan sustitución y transposición para ganar fuerza.',
    groups: [
      {
        items: [
          { name: 'Cifrado de Rossignol', note: 'La Gran Cifra de Luis XIV' },
          { name: 'Cifra ADFGVX', note: 'Fritz Nebel' },
          { name: 'Cifrado VIC', note: 'Espías soviéticos' },
          { name: 'Cifrado bífido de Delastelle', note: 'Cuadrado de Polibio' },
          { name: 'Cifrado trífido de Delastelle', note: 'Cubo de Polibio' },
          { name: 'Cifrado Four-Square', note: 'Cuatro cuadrados' },
        ],
      },
    ],
  },
  {
    id: 'maquinas',
    numeral: 'IV',
    title: 'Cifrados electromecánicos de máquina',
    blurb: 'Rotores, relés y engranajes cifran cada letra al instante.',
    groups: [
      {
        items: [
          { name: 'Enigma', note: 'Alemania', to: '/enigma' },
          { name: 'Typex', note: 'Reino Unido', to: '/typex' },
          { name: 'Lorenz SZ40 / SZ42', note: 'Alemania' },
          { name: 'M-209 / Hagelin', note: 'EE. UU. / Suecia' },
          { name: 'SIGABA / ECM Mark II', note: 'EE. UU.' },
          { name: 'Purple / Type B', note: 'Japón' },
        ],
      },
    ],
  },
]

export const ALL_METHODS: Method[] = CATEGORIES.flatMap((c) =>
  c.groups.flatMap((g) => g.items),
)
export const AVAILABLE_COUNT = ALL_METHODS.filter((m) => m.to).length
