/**
 * Nomenclátor al estilo de la Gran Cifra de los Rossignol: números para letras y sílabas,
 * varias opciones para las frecuentes, números nulos y uno que anula el anterior. La
 * tabla se genera aquí: NO es la histórica.
 */
import type { Direction } from '@/lib/alphabet'
import { normalize } from '@/lib/alphabet'

/** Unidad y cuántos números (homófonos) tiene. */
const UNITS: [string, number][] = [
  ...Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ', (letter): [string, number] => [
    letter,
    'EA'.includes(letter) ? 4 : 'OSNRILDT'.includes(letter) ? 2 : 1,
  ]),
  ...'DE LA EL EN QUE ES LOS LAS CON POR UN ER AL AR OS RE ST CI NO TA DO MA SE TE'
    .split(' ')
    .map((syllable): [string, number] => [
      syllable,
      ['DE', 'LA', 'EL', 'EN', 'QUE'].includes(syllable) ? 2 : 1,
    ]),
]

export const NULL = ''
export const DELETE = '⌫'

export interface Entry {
  unit: string
  codes: number[]
}

function random(seed: number) {
  let state = seed
  return () => {
    state = (state * 48271) % 2147483647
    return state / 2147483647
  }
}

/** Reparte los números del 1 en adelante, barajados según la semilla. */
export function buildTable(seed: number) {
  const units: [string, number][] = [...UNITS, [NULL, 6], [DELETE, 3]]
  const total = units.reduce((sum, [, count]) => sum + count, 0)
  const next = random((seed % 2147483646) + 1)
  const numbers = Array.from({ length: total }, (_, i) => i + 1)
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1))
    ;[numbers[i], numbers[j]] = [numbers[j], numbers[i]]
  }
  return units.map(([unit, count]): Entry => ({
    unit,
    codes: numbers.splice(0, count).toSorted((a, b) => a - b),
  }))
}

export interface Group {
  unit: string
  code: number
}

export function rossignol(
  text: string,
  { seed, traps }: { seed: number; traps: boolean },
  direction: Direction,
) {
  const table = buildTable(seed)
  const meaning = new Map(table.flatMap((e) => e.codes.map((code) => [code, e.unit])))

  if (direction === 'decrypt') {
    const groups = (text.match(/\d+/g) ?? []).map((digits) => ({
      code: Number(digits),
      unit: meaning.get(Number(digits)) ?? '?',
    }))
    const units: string[] = []
    for (const { unit } of groups) {
      if (unit === DELETE) units.pop()
      else if (unit !== NULL) units.push(unit)
    }
    return { table, groups, output: units.join('') }
  }

  const codesOf = new Map(table.map((e) => [e.unit, e.codes]))
  const syllables = table
    .map((e) => e.unit)
    .filter((unit) => /^[A-Z]{2,}$/.test(unit))
    .toSorted((a, b) => b.length - a.length)
  const used = new Map<string, number>()
  const groups: Group[] = []
  // Los homófonos se usan por turnos, para que el resultado sea repetible.
  const emit = (unit: string) => {
    const codes = codesOf.get(unit)!
    const turn = used.get(unit) ?? 0
    used.set(unit, turn + 1)
    groups.push({ unit, code: codes[turn % codes.length] })
  }

  let count = 0
  for (const word of normalize(text).split(/[^A-Z]+/)) {
    for (let at = 0; at < word.length;) {
      const unit = syllables.find((s) => word.startsWith(s, at)) ?? word[at]
      emit(unit)
      at += unit.length
      count++
      if (traps && count % 4 === 0) emit(NULL)
      if (traps && count % 7 === 0) {
        // Una letra falsa seguida de la orden de borrarla.
        emit('E')
        emit(DELETE)
      }
    }
  }
  return { table, groups, output: groups.map((g) => g.code).join(' ') }
}
