import { ALPHABET_27, normalize } from '@/lib/alphabet'
import type { Direction } from '@/lib/alphabet'
import { interrupted, railFence, routeLayout, scytale } from './layouts'
import { columnar, keyColumns } from '@/lib/columnar'
import type { Layout } from '@/lib/columnar'
import type { Route } from './layouts'

export type Spec =
  | { method: 'scytale'; faces: number }
  | { method: 'railfence'; rails: number }
  | { method: 'columnar'; key: string; pad: boolean }
  | { method: 'double'; key: string; secondKey: string; pad: boolean }
  | { method: 'route'; width: number; route: Route }
  | { method: 'interrupted'; key: string }

export interface Stage extends Layout {
  /** Texto que se escribe en la rejilla, en orden de escritura. */
  input: string[]
}

/** Una función de rejilla por cada pasada; el doble columnar tiene dos. */
function layoutsOf(spec: Spec): ((length: number) => Layout)[] {
  switch (spec.method) {
    case 'scytale':
      return [(n) => scytale(n, spec.faces)]
    case 'railfence':
      return [(n) => railFence(n, spec.rails)]
    case 'route':
      return [(n) => routeLayout(n, spec.width, spec.route)]
    case 'interrupted':
      return [(n) => interrupted(n, spec.key)]
    case 'columnar':
      return [(n) => columnar(n, spec.key)]
    case 'double':
      return [(n) => columnar(n, spec.key), (n) => columnar(n, spec.secondKey)]
  }
}

/** Ancho al que se completa el mensaje con X al cifrar; 1 si no se rellena. */
function blockOf(spec: Spec, length: number): number {
  if (spec.method === 'scytale') return spec.faces
  if (spec.method === 'route') return spec.width
  if ((spec.method === 'columnar' || spec.method === 'double') && spec.pad) {
    // En el doble se completa la primera rejilla.
    return keyColumns(spec.key).columns.length || length
  }
  return 1
}

const hasKeys = (spec: Spec) =>
  !('key' in spec) ||
  (keyColumns(spec.key).columns.length > 0 &&
    (spec.method !== 'double' || keyColumns(spec.secondKey).columns.length > 0))

export const clean = (text: string) =>
  Array.from(normalize(text, ALPHABET_27)).filter(
    (c) => ALPHABET_27.includes(c) || /\d/.test(c),
  )

export function transpose(text: string, spec: Spec, direction: Direction) {
  let letters = clean(text)
  if (!hasKeys(spec) || letters.length === 0) return { output: '', stages: [] }

  const layouts = layoutsOf(spec)
  const stages: Stage[] = []

  if (direction === 'encrypt') {
    const block = blockOf(spec, letters.length)
    while (letters.length % block !== 0) letters.push('X')
    for (const layout of layouts) {
      const stage = { ...layout(letters.length), input: letters }
      stages.push(stage)
      letters = stage.order.map((i) => stage.input[i])
    }
  } else {
    // Se deshacen las pasadas de la última a la primera.
    for (const layout of layouts.toReversed()) {
      const stage = layout(letters.length)
      const input = Array<string>(letters.length)
      stage.order.forEach((from, to) => (input[from] = letters[to]))
      stages.unshift({ ...stage, input })
      letters = input
    }
  }
  return { output: letters.join(''), stages }
}

/**
 * Sigue la letra número `index` del criptograma hacia atrás: en qué posición de la
 * entrada estaba en cada pasada.
 */
export function trace(stages: Stage[], index: number) {
  const positions: number[] = []
  let at = index
  for (const stage of stages.toReversed()) {
    at = stage.order[at]
    positions.unshift(at)
  }
  return positions
}
