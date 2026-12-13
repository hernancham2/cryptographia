import type { SimulatorPath } from './simulators'

/** Índice de métodos de cifrado del proyecto. `to` marca los que ya tienen simulador. */

export interface Method {
  name: string
  /** Dato breve (país o época) cuando se conoce. */
  note?: string
  to?: SimulatorPath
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
          { name: 'Cifrado Atbash', to: '/atbash' },
          { name: 'Cifrado de Julio César', to: '/cesar' },
          { name: 'Cifrado Afín', to: '/afin' },
          { name: 'Cifrado de Napoleón / Francmasón', to: '/francmason' },
          { name: 'Cifrado de Roger Bacon', to: '/bacon' },
          { name: 'Cifrado de Geoffrey Chaucer', to: '/chaucer' },
        ],
      },
      {
        title: 'Sustitución polialfabética',
        items: [
          { name: 'Cifrado de Blaise de Vigenère', to: '/vigenere' },
          { name: 'Cifrado de Vernam', to: '/vernam', note: 'One Time Pad clásico' },
          { name: 'Cifrado de Leon Battista Alberti', to: '/alberti' },
        ],
      },
      {
        title: 'Sustitución poligráfica',
        items: [
          { name: 'Cifrado de Hill', to: '/hill' },
          { name: 'Cifrado de Polibio', to: '/polibio', note: 'Cuadrado de Polibio' },
          { name: 'Cifrado de Playfair', to: '/playfair', note: 'Barón Lyon Playfair' },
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
          { name: 'Escítala espartana', to: '/escitala' },
          { name: 'Transposición columnar simple', to: '/columnar' },
          { name: 'Transposición columnar doble', to: '/columnar-doble' },
          { name: 'Transposición por ruta', to: '/ruta', note: 'Route Cipher' },
          {
            name: 'Transposición por interrupción',
            to: '/interrumpida',
            note: 'Interrupted Transposition',
          },
          { name: 'Rail Fence', to: '/rail-fence', note: 'Zig-Zag' },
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
          {
            name: 'Cifrado de Rossignol',
            to: '/rossignol',
            note: 'La Gran Cifra de Luis XIV',
          },
          { name: 'Cifra ADFGVX', to: '/adfgvx', note: 'Fritz Nebel' },
          { name: 'Cifrado VIC', to: '/vic', note: 'Espías soviéticos' },
          {
            name: 'Cifrado bífido de Delastelle',
            to: '/bifido',
            note: 'Cuadrado de Polibio',
          },
          {
            name: 'Cifrado trífido de Delastelle',
            to: '/trifido',
            note: 'Cubo de Polibio',
          },
          {
            name: 'Cifrado Four-Square',
            to: '/cuatro-cuadrados',
            note: 'Cuatro cuadrados',
          },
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
          { name: 'Lorenz SZ40 / SZ42', note: 'Alemania', to: '/lorenz' },
          { name: 'M-209 / Hagelin', note: 'EE. UU. / Suecia' },
          { name: 'SIGABA / ECM Mark II', note: 'EE. UU.' },
          { name: 'Purple / Type B', note: 'Japón' },
        ],
      },
    ],
  },
  {
    id: 'bloque',
    numeral: 'V',
    title: 'Cifrados de bloque modernos',
    blurb:
      'Cifran grupos de bits mediante rondas repetidas de sustitución y permutación.',
    groups: [
      {
        items: [
          { name: 'DES', note: 'EE. UU., 1977', to: '/des' },
          { name: 'Triple DES (3DES)', note: 'EDE con tres claves', to: '/triple-des' },
        ],
      },
    ],
  },
]

export const ALL_METHODS: Method[] = CATEGORIES.flatMap((c) =>
  c.groups.flatMap((g) => g.items),
)
export const AVAILABLE_COUNT = ALL_METHODS.filter((m) => m.to).length
