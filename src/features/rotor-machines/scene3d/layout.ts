import { Vector3 } from 'three'
import type { SignalStep } from '@/features/rotor-machines/engine/machine'
import { indexLetter } from '@/features/rotor-machines/engine/machine'

export const STEP = (Math.PI * 2) / 26

export const KEY_ROWS = ['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNML']

export const TYPEX_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']

export type MachineKind = 'enigma' | 'typex'

const ROWS: Record<MachineKind, string[]> = {
  enigma: KEY_ROWS,
  typex: TYPEX_ROWS,
}

/**
 * Máquina cuya geometría describen keyPos / socketPos / lampPos y los cables.
 * La escena la fija al renderizar, antes que cualquier pieza que dependa de ella.
 */
let kind: MachineKind = 'enigma'
export const setMachineKind = (k: MachineKind) => {
  kind = k
}

/** Impresora de texto cifrado (tambor derecho del Typex) y de texto claro (izquierdo). */
export const TYPEX_DRUM_X = 34
export const TYPEX_DRUM_Z = -4
export const TYPEX_PRINT = new Vector3(TYPEX_DRUM_X - 3, 12.5, TYPEX_DRUM_Z + 3)

/** Plugboard del Typex (bloque extraíble a la derecha): fila del teclado y fila de las ruedas. */
export const TYPEX_PLUG = { x: 32, y: 4.6, zWheel: 13.6, zKey: 17.8, pitch: 0.74 }
/**
 * Reflector reconfigurable del Typex (panel extraíble a la izquierda): 26 orificios en tres
 * columnas, R–Z, J–Q y A–I de izquierda a derecha, como en la máquina real.
 */
export const TYPEX_REFL = { x: -32, y: 4.6, zStart: 10.6, pitchX: 2.7, pitchZ: 1.35 }

export const plugX = (i: number) => TYPEX_PLUG.x + (i - 12.5) * TYPEX_PLUG.pitch
export const plugTop = (i: number) =>
  new Vector3(plugX(i), TYPEX_PLUG.y + 0.5, TYPEX_PLUG.zKey)
export const plugBottom = (i: number) =>
  new Vector3(plugX(i), TYPEX_PLUG.y + 0.5, TYPEX_PLUG.zWheel)
/** Columna (0 = izquierda) y fila de cada letra en el panel del reflector. */
export const reflCell = (i: number) =>
  i >= 17 ? { col: 0, row: i - 17 } : i >= 9 ? { col: 1, row: i - 9 } : { col: 2, row: i }
export const reflSocket = (i: number) => {
  const { col, row } = reflCell(i)
  return new Vector3(
    TYPEX_REFL.x + (col - 1) * TYPEX_REFL.pitchX,
    TYPEX_REFL.y + 0.5,
    TYPEX_REFL.zStart + row * TYPEX_REFL.pitchZ,
  )
}
const KEY_PITCH = 2.8

export const ROTOR_R = 4.2
export const ROTOR_T = 1.7
export const PITCH = 3.9
export const AXIS_Y = 12.2
export const AXIS_Z = -8.5
export const CONTACT_R = 3.2

export const BODY = { x: 16, top: 9, back: -16, front: 16.5 }

export const STAGE_COLORS = {
  keyboard: '#0e7490',
  plugboard: '#475569',
  lamp: '#d97706',
  reflector: '#c026d3',
  // de derecha (rápido) a izquierda
  rotors: ['#ea580c', '#16a34a', '#2563eb', '#7c3aed', '#0891b2'],
}

export const rotorColor = (slot: number, n: number) => STAGE_COLORS.rotors[n - 1 - slot]

export function stepColor(step: SignalStep, n: number): string {
  switch (step.kind) {
    case 'keyboard':
      return STAGE_COLORS.keyboard
    case 'plugboard-in':
    case 'plugboard-out':
      return STAGE_COLORS.plugboard
    case 'lamp':
      return STAGE_COLORS.lamp
    case 'reflector':
      return STAGE_COLORS.reflector
    default:
      return rotorColor(step.slot!, n)
  }
}

function keyCell(letter: string) {
  const rows = ROWS[kind]
  for (let r = 0; r < rows.length; r++) {
    const col = rows[r].indexOf(letter)
    if (col >= 0) return { row: r, x: (col - (rows[r].length - 1) / 2) * KEY_PITCH }
  }
  return { row: 0, x: 0 }
}

export const keyPos = (index: number) => {
  const { row, x } = keyCell(indexLetter(index))
  return new Vector3(x, 7.4, 5.6 + row * 3.2)
}

export const lampPos = (index: number) => {
  if (kind === 'typex') return TYPEX_PRINT.clone()
  const { row, x } = keyCell(indexLetter(index))
  return new Vector3(x, 8.9, -0.8 + row * 2.6)
}

export const socketPos = (index: number) => {
  if (kind === 'typex') return plugBottom(index)
  const { row, x } = keyCell(indexLetter(index))
  return new Vector3(x, 5.8 - row * 1.9, BODY.front + 0.1)
}

export function layout(n: number) {
  const slotX = (slot: number) => (slot - (n - 1) / 2) * PITCH
  return {
    slotX,
    reflectorX: slotX(0) - PITCH,
    etwX: slotX(n - 1) + PITCH,
  }
}

export const contactPos = (x: number, index: number, radius = CONTACT_R) => {
  const a = -index * STEP
  return new Vector3(x, AXIS_Y + radius * Math.cos(a), AXIS_Z + radius * Math.sin(a))
}

function bezier(
  p0: Vector3,
  p1: Vector3,
  p2: Vector3,
  p3: Vector3,
  segments = 24,
): Vector3[] {
  const pts: Vector3[] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const u = 1 - t
    pts.push(
      new Vector3()
        .addScaledVector(p0, u * u * u)
        .addScaledVector(p1, 3 * u * u * t)
        .addScaledVector(p2, 3 * u * t * t)
        .addScaledVector(p3, t * t * t),
    )
  }
  return pts
}

/** Cable del plugboard: desciende y sale hacia delante entre dos enchufes. */
export function cablePoints(a: number, b: number): Vector3[] {
  // Typex: un hilo del plugboard va de la fila del teclado (a) a la de las ruedas (b)
  if (kind === 'typex') return [plugTop(a), plugBottom(b)]
  const pa = socketPos(a).add(new Vector3(0, 0, 0.9))
  const pb = socketPos(b).add(new Vector3(0, 0, 0.9))
  const sag = 1.4 + Math.abs(pa.x - pb.x) * 0.1
  const c1 = pa.clone().add(new Vector3(0, -sag, 2.4))
  const c2 = pb.clone().add(new Vector3(0, -sag, 2.4))
  return bezier(pa, c1, c2, pb)
}

/** Cableado fijo entre un enchufe del plugboard y el contacto de la rueda de entrada. */
export function harnessPoints(index: number, n: number): Vector3[] {
  const { etwX } = layout(n)
  const s = socketPos(index)
  const e = contactPos(etwX, index)
  if (kind === 'typex') {
    return bezier(
      s,
      new Vector3(s.x, s.y + 1.5, s.z - 6),
      new Vector3(etwX + 6, e.y, e.z + 2),
      e.clone().add(new Vector3(0.1, 0, 0)),
    )
  }
  return bezier(
    s,
    new Vector3(s.x, s.y, 2),
    new Vector3(etwX + 6, e.y, e.z + 2),
    e.clone().add(new Vector3(0.1, 0, 0)),
  )
}

export function keyToSocket(index: number): Vector3[] {
  const k = keyPos(index)
  const s = kind === 'typex' ? plugTop(index) : socketPos(index)
  if (kind === 'typex') {
    return bezier(
      k.clone().add(new Vector3(0, -1.2, 0)),
      new Vector3(k.x, 4.5, k.z + 3),
      new Vector3(s.x - 4, s.y + 1, s.z - 3),
      s,
    )
  }
  return bezier(
    k.clone().add(new Vector3(0, -1.2, 0)),
    new Vector3(k.x, 5, k.z + 1),
    new Vector3(s.x, s.y, 11),
    s,
  )
}

export function socketToLamp(index: number): Vector3[] {
  const s = kind === 'typex' ? plugTop(index) : socketPos(index)
  const l = lampPos(index)
  if (kind === 'typex') {
    return bezier(
      s,
      new Vector3(s.x, s.y + 3, s.z - 3),
      new Vector3(l.x, l.y, l.z + 6),
      l,
    )
  }
  return bezier(
    s,
    new Vector3(s.x, s.y, 3),
    new Vector3(l.x, 5.5, l.z + 2),
    l.clone().add(new Vector3(0, -0.3, 0)),
  )
}

/** Hilo del reflector extraíble (Typex): del contacto de la rueda al enchufe de la caja. */
export function reflectorLead(index: number, n: number): Vector3[] {
  const c = contactPos(layout(n).reflectorX + ROTOR_T / 2, index)
  const s = reflSocket(index)
  return bezier(
    c,
    new Vector3(c.x - 4, c.y, c.z + 1),
    new Vector3(s.x + 5, s.y + 3, s.z - 8),
    s,
  )
}

/** Cordón de parcheo que une dos enchufes del reflector extraíble. */
export function patchCord(a: number, b: number): Vector3[] {
  const pa = reflSocket(a)
  const pb = reflSocket(b)
  const h = 1.6 + pa.distanceTo(pb) * 0.1
  return bezier(
    pa,
    pa.clone().add(new Vector3(0, h, 0)),
    pb.clone().add(new Vector3(0, h, 0)),
    pb,
    16,
  )
}

export interface PathPiece {
  stepIndex: number
  color: string
  back: boolean
  points: Vector3[]
}

const last = (pts: Vector3[]) => pts[pts.length - 1]

/** Construye los polilíneas 3D de cada paso del recorrido, encadenadas. */
export function buildSignalPath(steps: SignalStep[], n: number): PathPiece[] {
  const { slotX, reflectorX } = layout(n)
  const half = ROTOR_T / 2
  const pieces: PathPiece[] = []
  let prev: Vector3 | null = null

  steps.forEach((step, stepIndex) => {
    const color = stepColor(step, n)
    let back = false
    let pts: Vector3[] = []
    switch (step.kind) {
      case 'keyboard': {
        const k = keyPos(step.from)
        pts = [
          k.clone().add(new Vector3(0, 1.4, 0)),
          k.clone().add(new Vector3(0, -1.2, 0)),
        ]
        break
      }
      case 'plugboard-in': {
        pts = keyToSocket(step.from)
        if (step.from !== step.to || kind === 'typex') {
          pts = [...pts, ...cablePoints(step.from, step.to)]
        }
        pts = [...pts, ...harnessPoints(step.to, n)]
        break
      }
      case 'rotor-in': {
        const x = slotX(step.slot!)
        pts = [contactPos(x + half, step.from), contactPos(x - half, step.to)]
        // sin plugboard (Typex) la señal va del teclado a la rueda de entrada por el cableado fijo
        if (steps[stepIndex - 1]?.kind === 'keyboard') {
          pts = [...keyToSocket(step.from), ...harnessPoints(step.from, n), ...pts]
        }
        break
      }
      case 'reflector': {
        if (kind === 'typex') {
          pts = [
            ...reflectorLead(step.from, n),
            ...patchCord(step.from, step.to),
            ...reflectorLead(step.to, n).toReversed(),
          ]
          break
        }
        const x = reflectorX + half
        const a = contactPos(x, step.from)
        const b = contactPos(x, step.to)
        const mid = a.clone().add(b).multiplyScalar(0.5)
        mid.x -= 1.1
        pts = bezier(a, mid, mid, b, 16)
        break
      }
      case 'rotor-out': {
        back = true
        const x = slotX(step.slot!)
        pts = [contactPos(x - half, step.from), contactPos(x + half, step.to)]
        break
      }
      case 'plugboard-out': {
        back = true
        pts = harnessPoints(step.from, n).toReversed()
        if (kind === 'typex') pts = [...pts, plugBottom(step.from), plugTop(step.to)]
        else if (step.from !== step.to) pts = [...pts, ...cablePoints(step.from, step.to)]
        break
      }
      case 'lamp': {
        back = true
        pts = socketToLamp(step.to)
        if (steps[stepIndex - 1]?.kind === 'rotor-out') {
          pts = [...harnessPoints(step.to, n).toReversed(), ...pts]
        }
        break
      }
    }
    if (prev) pts = [prev, ...pts]
    prev = last(pts)
    pieces.push({ stepIndex, color, back, points: pts })
  })
  return pieces
}

export function polylineLength(points: Vector3[]): number {
  let total = 0
  for (let i = 1; i < points.length; i++) total += points[i].distanceTo(points[i - 1])
  return total
}

/** Recorta una polilínea a la fracción `t` de su longitud; devuelve también la cabeza. */
export function slicePolyline(
  points: Vector3[],
  t: number,
): { points: Vector3[]; head: Vector3 } {
  const total = polylineLength(points)
  if (t >= 1 || total === 0) return { points, head: last(points) }
  let remaining = total * Math.max(0, t)
  const out = [points[0]]
  for (let i = 1; i < points.length; i++) {
    const seg = points[i].distanceTo(points[i - 1])
    if (seg >= remaining) {
      const head = points[i - 1].clone().lerp(points[i], seg === 0 ? 0 : remaining / seg)
      out.push(head)
      return { points: out, head }
    }
    remaining -= seg
    out.push(points[i])
  }
  return { points: out, head: last(points) }
}
