import { Edges, Line } from '@react-three/drei'
import { memo, useMemo } from 'react'
import { BufferGeometry, DoubleSide, ExtrudeGeometry, Shape } from 'three'
import type { Vector3 } from 'three'
import {
  AXIS_Z,
  TYPEX_DRUM_X,
  TYPEX_DRUM_Z,
  TYPEX_PLUG,
  TYPEX_PRINT,
  TYPEX_REFL,
  patchCord,
  plugBottom,
  plugTop,
  reflCell,
  reflSocket,
  reflectorLead,
} from './layout'
import { ALPHABET } from '@/features/rotor-machines/engine/data'
import { reflectorPairsOf } from '@/features/rotor-machines/engine/machine'
import { Glass } from './parts'
import type { ScenePalette } from './palette'
import { letterTexture } from './textures'

/** Base achaflanada del Typex: una losa baja y ancha con los vértices cortados. */
function baseShape() {
  const s = new Shape()
  const pts: [number, number][] = [
    [-30, -18],
    [30, -18],
    [48, -8],
    [48, 8],
    [34, 23],
    [-34, 23],
    [-48, 8],
    [-48, -8],
  ]
  pts.forEach(([x, z], i) => (i === 0 ? s.moveTo(x, -z) : s.lineTo(x, -z)))
  s.closePath()
  return s
}

/**
 * Tambor en "C" (cubierta de las bobinas de papel): un anillo con una ranura que mira
 * hacia el centro y el frente de la máquina.
 */
function drumShape(facing: number) {
  const R = 12
  const r = 6.5
  const h = 0.42
  const a0 = facing + h
  const a1 = facing + Math.PI * 2 - h
  const s = new Shape()
  s.moveTo(Math.cos(a0) * R, Math.sin(a0) * R)
  s.absarc(0, 0, R, a0, a1, false)
  s.lineTo(Math.cos(a1) * r, Math.sin(a1) * r)
  s.absarc(0, 0, r, a1, a0, true)
  s.closePath()
  return s
}

function Extruded({
  shape,
  depth,
  palette,
  position,
  opacity,
  edge,
}: {
  shape: Shape
  depth: number
  palette: ScenePalette
  position: [number, number, number]
  opacity: number
  edge?: string
}) {
  const geometry = useMemo(
    () => new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 40 }),
    [shape, depth],
  )
  return (
    // La forma se dibuja en XY y se extruye en Z: se gira para que la altura sea el eje Y.
    <mesh geometry={geometry} position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <meshBasicMaterial
        color={palette.face}
        transparent
        opacity={opacity}
        depthWrite={false}
        side={DoubleSide}
      />
      <Edges color={edge ?? palette.ink} threshold={25} />
    </mesh>
  )
}

export const TypexCasing = memo(function TypexCasing({
  palette,
  interior,
}: {
  palette: ScenePalette
  interior: boolean
}) {
  const base = useMemo(() => baseShape(), [])
  const opacity = interior ? palette.faceOpacity : 0.7
  return (
    <group>
      <Extruded
        shape={base}
        depth={4}
        palette={palette}
        position={[0, 0, 0]}
        opacity={opacity}
      />
      {/* Caja del teclado, que sobresale por delante de la base */}
      <Glass
        size={[34, 9, 24]}
        position={[0, 4.5, 13]}
        palette={palette}
        opacity={opacity}
      />
      {/* Compartimento de las cinco ruedas, con su tapa */}
      <Glass
        size={[36, 14, 12]}
        position={[0, 11, AXIS_Z]}
        palette={palette}
        opacity={interior ? palette.faceOpacity * 0.7 : 0.45}
        edge={palette.faint}
      />
      <Glass
        size={[34, 0.8, 11]}
        position={[0, 18.4, AXIS_Z]}
        palette={palette}
        opacity={palette.faceOpacity * 1.5}
      />
    </group>
  )
})

const DrumLetter = ({ ch, color, x }: { ch: string; color: string; x: number }) => (
  <sprite position={[x, 17, TYPEX_DRUM_Z]} scale={[5, 5, 1]} renderOrder={10}>
    <spriteMaterial map={letterTexture(ch, color)} depthTest={false} transparent />
  </sprite>
)

/** Los dos tambores: texto claro (izquierda) y texto cifrado (derecha). */
export const TypexPrinters = memo(function TypexPrinters({
  palette,
  typed,
  printed,
}: {
  palette: ScenePalette
  typed: string | null
  printed: string | null
}) {
  const left = useMemo(() => drumShape(-Math.PI / 4), [])
  const right = useMemo(() => drumShape((-3 * Math.PI) / 4), [])
  return (
    <group>
      <Extruded
        shape={left}
        depth={10}
        palette={palette}
        position={[-TYPEX_DRUM_X, 4, TYPEX_DRUM_Z]}
        opacity={palette.faceOpacity * 1.3}
      />
      <Extruded
        shape={right}
        depth={10}
        palette={palette}
        position={[TYPEX_DRUM_X, 4, TYPEX_DRUM_Z]}
        opacity={palette.faceOpacity * 1.3}
      />
      {/* Punto donde se imprime el texto cifrado */}
      <mesh position={TYPEX_PRINT}>
        <sphereGeometry args={[0.45, 12, 8]} />
        <meshBasicMaterial color={printed ? '#d97706' : palette.faint} />
      </mesh>
      {typed && <DrumLetter ch={typed} color="#0e7490" x={-TYPEX_DRUM_X} />}
      {printed && <DrumLetter ch={printed} color="#d97706" x={TYPEX_DRUM_X} />}
    </group>
  )
})

const CORD = '#d4a017'

/** Segmentos sueltos en una sola malla: miles de hilos sin una llamada de dibujo por hilo. */
function Segments({
  points,
  color,
  opacity = 1,
}: {
  points: Vector3[][]
  color: string
  opacity?: number
}) {
  const geometry = useMemo(() => {
    const g = new BufferGeometry()
    const flat: Vector3[] = []
    for (const line of points) {
      for (let i = 1; i < line.length; i++) flat.push(line[i - 1], line[i])
    }
    g.setFromPoints(flat)
    return g
  }, [points])
  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </lineSegments>
  )
}

function FlatLetter({
  ch,
  position,
  size,
  color,
}: {
  ch: string
  position: [number, number, number]
  size: number
  color: string
}) {
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={letterTexture(ch, color)} transparent depthWrite={false} />
    </mesh>
  )
}

/**
 * Plugboard extraíble del Typex: una fila de contactos del lado del teclado y otra del lado de
 * las ruedas, unidas por hilos. Sin cables, cada letra va derecha a la suya; cada cable de la
 * configuración cruza un hilo hacia otro contacto.
 */
export const TypexPlugUnit = memo(function TypexPlugUnit({
  palette,
  forward,
}: {
  palette: ScenePalette
  forward: number[]
}) {
  const wires = useMemo(
    () => forward.map((to, i) => [plugTop(i), plugBottom(to)]),
    [forward],
  )
  const crossed = useMemo(
    () => wires.filter((_, i) => forward[i] !== i),
    [wires, forward],
  )
  const straight = useMemo(
    () => wires.filter((_, i) => forward[i] === i),
    [wires, forward],
  )
  return (
    <group>
      <Glass
        size={[26 * TYPEX_PLUG.pitch + 1.8, 2, 8.4]}
        position={[TYPEX_PLUG.x, TYPEX_PLUG.y, (TYPEX_PLUG.zWheel + TYPEX_PLUG.zKey) / 2]}
        palette={palette}
        opacity={0.35}
      />
      <Segments points={straight} color={CORD} opacity={0.55} />
      <Segments points={crossed} color={CORD} />
      {Array.from({ length: 26 }, (_, i) => {
        const top = plugTop(i)
        const bottom = plugBottom(i)
        return (
          <group key={i}>
            <mesh position={top}>
              <sphereGeometry args={[0.24, 8, 6]} />
              <meshBasicMaterial color={palette.ink} />
            </mesh>
            <mesh position={bottom}>
              <sphereGeometry args={[0.24, 8, 6]} />
              <meshBasicMaterial color={palette.ink} />
            </mesh>
            <FlatLetter
              ch={ALPHABET[i]}
              position={[top.x, top.y - 0.3, top.z + 1.1]}
              size={0.9}
              color={palette.ink}
            />
          </group>
        )
      })}
    </group>
  )
})

/**
 * Reflector reconfigurable del Typex: un panel negro con 26 orificios en tres columnas
 * (R–Z, J–Q, A–I) y trece cordones amarillos de parcheo, uno por cada pareja de letras.
 */
export const TypexReflectorUnit = memo(function TypexReflectorUnit({
  palette,
  wiring,
  n,
}: {
  palette: ScenePalette
  wiring: string
  n: number
}) {
  const pairs = useMemo(() => reflectorPairsOf(wiring), [wiring])
  const leads = useMemo(
    () => Array.from({ length: 26 }, (_, i) => reflectorLead(i, n)),
    [n],
  )
  const depth = 8 * TYPEX_REFL.pitchZ + 3.6
  return (
    <group>
      <Glass
        size={[2 * TYPEX_REFL.pitchX + 4.4, 1.6, depth]}
        position={[TYPEX_REFL.x, TYPEX_REFL.y, TYPEX_REFL.zStart + 4 * TYPEX_REFL.pitchZ]}
        palette={palette}
        opacity={0.5}
      />
      <Segments points={leads} color={palette.faint} opacity={0.35} />
      {pairs.map(([a, b], k) => (
        <Line
          key={a + b}
          points={patchCord(ALPHABET.indexOf(a), ALPHABET.indexOf(b))}
          color={CORD}
          lineWidth={3}
          dashed={k % 5 === 4}
          dashSize={0.5}
          gapSize={0.3}
        />
      ))}
      {Array.from({ length: 26 }, (_, i) => {
        const p = reflSocket(i)
        const { col } = reflCell(i)
        return (
          <group key={i}>
            <mesh position={p}>
              <cylinderGeometry args={[0.38, 0.38, 0.5, 12]} />
              <meshBasicMaterial color={palette.ink} />
            </mesh>
            <FlatLetter
              ch={ALPHABET[i]}
              position={[
                p.x + (col === 0 ? -1.15 : col === 2 ? 1.15 : 0),
                p.y - 0.2,
                p.z - (col === 1 ? 0.8 : 0),
              ]}
              size={0.95}
              color={palette.ink}
            />
          </group>
        )
      })}
    </group>
  )
})
