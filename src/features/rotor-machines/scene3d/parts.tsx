import { Edges } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { memo, useMemo, useRef } from 'react'
import { CatmullRomCurve3, DoubleSide, TubeGeometry } from 'three'
import type { Group, Vector3 } from 'three'
import { ALPHABET, ROTORS } from '@/features/rotor-machines/engine/data'
import { indexLetter, rotorNotches } from '@/features/rotor-machines/engine/machine'
import {
  AXIS_Y,
  AXIS_Z,
  BODY,
  CONTACT_R,
  PITCH,
  ROTOR_R,
  ROTOR_T,
  STEP,
  cablePoints,
  contactPos,
  harnessPoints,
  keyPos,
  lampPos,
  layout,
  rotorColor,
  socketPos,
} from './layout'
import type { ScenePalette } from './palette'
import { badgeTexture, letterTexture, ringTexture } from './textures'

type Vec3 = [number, number, number]

interface GlassProps {
  size: Vec3
  position?: Vec3
  rotation?: Vec3
  palette: ScenePalette
  opacity?: number
  edge?: string
  threshold?: number
}

/** Sólido translúcido con aristas marcadas: el estilo "plano técnico" de la máquina. */
export function Glass({
  size,
  position,
  rotation,
  palette,
  opacity,
  edge,
  threshold = 20,
}: GlassProps) {
  return (
    <mesh position={position} rotation={rotation}>
      <boxGeometry args={size} />
      <meshBasicMaterial
        color={palette.face}
        transparent
        opacity={opacity ?? palette.faceOpacity}
        depthWrite={false}
        side={DoubleSide}
      />
      <Edges color={edge ?? palette.ink} threshold={threshold} />
    </mesh>
  )
}

export function Casing({
  palette,
  interior,
}: {
  palette: ScenePalette
  interior: boolean
}) {
  const depth = BODY.front - BODY.back
  const opacity = interior ? palette.faceOpacity : 0.8
  return (
    <group>
      <Glass
        size={[BODY.x * 2, BODY.top, depth]}
        position={[0, BODY.top / 2, (BODY.front + BODY.back) / 2]}
        palette={palette}
        opacity={opacity}
      />
      {/* Cubierta superior del compartimento de rotores */}
      <Glass
        size={[BODY.x * 2 - 6, 3.4, 11]}
        position={[0, BODY.top + 1.7 + 4.5, AXIS_Z - 0.5]}
        palette={palette}
        opacity={interior ? palette.faceOpacity * 0.6 : 0.5}
        edge={palette.faint}
      />
      {/* Tapa abierta */}
      <group position={[0, BODY.top, BODY.back]} rotation={[-1.95, 0, 0]}>
        <Glass
          size={[BODY.x * 2, 0.7, 28]}
          position={[0, 0.35, 14]}
          palette={palette}
          opacity={palette.faceOpacity * 1.4}
        />
        <Glass
          size={[BODY.x * 2 - 4, 0.5, 20]}
          position={[0, 0.9, 13]}
          palette={palette}
          opacity={0.04}
          edge={palette.faint}
        />
      </group>
    </group>
  )
}

const Label = ({
  ch,
  color,
  size,
  position,
  rotation,
}: {
  ch: string
  color: string
  size: number
  position: Vec3
  rotation?: Vec3
}) => (
  <mesh position={position} rotation={rotation}>
    <planeGeometry args={[size, size]} />
    <meshBasicMaterial map={letterTexture(ch, color)} transparent depthWrite={false} />
  </mesh>
)

export const Keyboard = memo(function Keyboard({
  palette,
  pressed,
}: {
  palette: ScenePalette
  pressed: number | null
}) {
  return (
    <group>
      {Array.from({ length: 26 }, (_, i) => {
        const p = keyPos(i)
        const down = pressed === i
        const dy = down ? -0.55 : 0
        return (
          <group key={i} position={[p.x, 0, p.z]}>
            <mesh position={[0, p.y - 1.5 + dy / 2, 0]}>
              <cylinderGeometry args={[0.28, 0.28, 3, 8]} />
              <meshBasicMaterial
                color={palette.face}
                transparent
                opacity={0.25}
                depthWrite={false}
              />
              <Edges color={palette.faint} threshold={40} />
            </mesh>
            <mesh position={[0, p.y + dy, 0]}>
              <cylinderGeometry args={[0.95, 0.95, 0.55, 20]} />
              <meshBasicMaterial
                color={down ? '#0e7490' : palette.keyCap}
                transparent
                opacity={down ? 0.9 : 0.78}
              />
              <Edges color={palette.ink} threshold={40} />
            </mesh>
            <Label
              ch={indexLetter(i)}
              color={down ? '#ffffff' : palette.ink === '#27455c' ? '#f1f5f9' : '#0f172a'}
              size={1.25}
              position={[0, p.y + 0.3 + dy, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            />
          </group>
        )
      })}
    </group>
  )
})

export const Lampboard = memo(function Lampboard({
  palette,
  lit,
}: {
  palette: ScenePalette
  lit: number | null
}) {
  return (
    <group>
      <Glass
        size={[27, 0.3, 8.6]}
        position={[0, 8.6, 1.1]}
        palette={palette}
        opacity={0.18}
      />
      {Array.from({ length: 26 }, (_, i) => {
        const p = lampPos(i)
        const on = lit === i
        return (
          <group key={i} position={[p.x, p.y, p.z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.8, 20]} />
              <meshBasicMaterial
                color={on ? '#fbbf24' : palette.lampOff}
                transparent
                opacity={on ? 1 : 0.55}
              />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.8, 0.9, 20]} />
              <meshBasicMaterial color={palette.ink} />
            </mesh>
            {on && (
              <mesh position={[0, 0.4, 0]}>
                <sphereGeometry args={[1.6, 16, 12]} />
                <meshBasicMaterial
                  color="#fbbf24"
                  transparent
                  opacity={0.28}
                  depthWrite={false}
                />
              </mesh>
            )}
            <Label
              ch={indexLetter(i)}
              color={on ? '#78350f' : palette.ink}
              size={1.05}
              position={[0, 0.05, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            />
          </group>
        )
      })}
    </group>
  )
})

export const Plugboard = memo(function Plugboard({
  palette,
  pairs,
  active,
}: {
  palette: ScenePalette
  pairs: [string, string][]
  active: Set<number>
}) {
  const cables = useMemo(
    () =>
      pairs.map(([a, b]) => ({
        a,
        b,
        pts: cablePoints(ALPHABET.indexOf(a), ALPHABET.indexOf(b)),
      })),
    [pairs],
  )
  return (
    <group>
      <Glass
        size={[30, 8.4, 0.5]}
        position={[0, 4.1, BODY.front - 0.05]}
        palette={palette}
        opacity={0.2}
      />
      {Array.from({ length: 26 }, (_, i) => {
        const s = socketPos(i)
        const on = active.has(i)
        return (
          <group key={i} position={[s.x, s.y, s.z]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.5, 0.5, 0.4, 14]} />
              <meshBasicMaterial
                color={on ? '#475569' : palette.face}
                transparent
                opacity={on ? 0.9 : 0.35}
              />
              <Edges color={palette.ink} threshold={40} />
            </mesh>
            <Label
              ch={indexLetter(i)}
              color={palette.ink}
              size={0.85}
              position={[0, 0.95, 0.12]}
            />
          </group>
        )
      })}
      {cables.map(({ a, b, pts }) => (
        <group key={a + b}>
          <Cable points={pts} color={palette.cable} />
          {[a, b].map((l) => {
            const s = socketPos(ALPHABET.indexOf(l))
            return (
              <mesh
                key={l}
                position={[s.x, s.y, s.z + 0.7]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.42, 0.42, 1.2, 10]} />
                <meshBasicMaterial color={palette.cable} />
              </mesh>
            )
          })}
        </group>
      ))}
    </group>
  )
})

function Cable({ points, color }: { points: Vector3[]; color: string }) {
  const geometry = useMemo(
    () => new TubeGeometry(new CatmullRomCurve3(points), 40, 0.14, 6, false),
    [points],
  )
  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial color={color} transparent opacity={0.85} />
    </mesh>
  )
}

/** Cableado fijo plugboard → rueda de entrada (tenue, para ver el circuito completo). */
export const Harness = memo(function Harness({
  palette,
  n,
}: {
  palette: ScenePalette
  n: number
}) {
  const geometries = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const pts = harnessPoints(i, n)
        return new Float32Array(pts.flatMap((p) => [p.x, p.y, p.z]))
      }),
    [n],
  )
  return (
    <group>
      {geometries.map((arr, i) => (
        <line key={i}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[arr, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color={palette.faint} transparent opacity={0.3} />
        </line>
      ))}
    </group>
  )
})

function Disc({
  radius,
  length,
  palette,
  color,
  opacity,
}: {
  radius: number
  length: number
  palette: ScenePalette
  color?: string
  opacity?: number
}) {
  return (
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[radius, radius, length, 52]} />
      <meshBasicMaterial
        color={color ?? palette.face}
        transparent
        opacity={opacity ?? palette.faceOpacity * 1.6}
        depthWrite={false}
        side={DoubleSide}
      />
      <Edges color={color ?? palette.ink} threshold={30} />
    </mesh>
  )
}

function contactArray(half: number) {
  const arr: number[] = []
  for (let i = 0; i < 26; i++) {
    const a = -i * STEP
    for (const side of [-half, half]) {
      arr.push(side, CONTACT_R * Math.cos(a), CONTACT_R * Math.sin(a))
    }
  }
  return new Float32Array(arr)
}

function Dots({ half, color }: { half: number; color: string }) {
  const arr = useMemo(() => contactArray(half), [half])
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[arr, 3]} />
      </bufferGeometry>
      <pointsMaterial color={color} size={0.34} sizeAttenuation />
    </points>
  )
}

function wiresArray(wiring: number[]) {
  const half = ROTOR_T / 2
  const arr: number[] = []
  wiring.forEach((to, from) => {
    const a = -from * STEP
    const b = -to * STEP
    arr.push(half, CONTACT_R * Math.cos(a), CONTACT_R * Math.sin(a))
    arr.push(-half, CONTACT_R * Math.cos(b), CONTACT_R * Math.sin(b))
  })
  return new Float32Array(arr)
}

function WireLines({
  arr,
  color,
  opacity,
}: {
  arr: Float32Array
  color: string
  opacity: number
}) {
  return (
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[arr, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </lineSegments>
  )
}

interface RotorProps {
  slot: number
  n: number
  id: string
  position: number
  ring: number
  palette: ScenePalette
  theme: 'light' | 'dark'
  stepped: boolean
  /** Estator: no muestra la letra de la ventana. */
  fixed?: boolean
}

export const Rotor = memo(function Rotor({
  slot,
  n,
  id,
  position,
  ring,
  theme,
  stepped,
  fixed = false,
}: RotorProps) {
  const { slotX } = layout(n)
  const color = rotorColor(slot, n)
  const ringRef = useRef<Group>(null)
  const coreRef = useRef<Group>(null)
  const angle = useRef<number | null>(null)

  const wiring = useMemo(
    () => [...ROTORS[id as keyof typeof ROTORS].wiring].map((c) => ALPHABET.indexOf(c)),
    [id],
  )
  const wires = useMemo(() => wiresArray(wiring), [wiring])
  const notches = useMemo(() => rotorNotches(id), [id])
  const band = theme === 'light' ? 'rgba(226,232,240,0.55)' : 'rgba(30,41,59,0.6)'
  const tex = useMemo(
    () => ringTexture(theme === 'light' ? '#1e293b' : '#e2e8f0', band),
    [theme, band],
  )

  useFrame((_, dt) => {
    const target = position * STEP
    if (angle.current === null) angle.current = target
    let d = target - angle.current
    d = ((((d + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI
    angle.current += d * (1 - Math.exp(-9 * dt))
    if (ringRef.current) ringRef.current.rotation.x = angle.current
    if (coreRef.current) coreRef.current.rotation.x = angle.current - ring * STEP
  })

  return (
    <group position={[slotX(slot), AXIS_Y, AXIS_Z]}>
      <group ref={ringRef}>
        <mesh rotation={[0, 0, -Math.PI / 2]}>
          <cylinderGeometry args={[ROTOR_R, ROTOR_R, ROTOR_T, 52, 1, false]} />
          <meshBasicMaterial
            map={tex}
            transparent
            opacity={0.92}
            depthWrite={false}
            side={DoubleSide}
          />
          <Edges color={color} threshold={30} />
        </mesh>
        {notches.map((nt) => (
          <mesh
            key={nt}
            position={[0, ROTOR_R * Math.cos(-nt * STEP), ROTOR_R * Math.sin(-nt * STEP)]}
            rotation={[-nt * STEP, 0, 0]}
          >
            <boxGeometry args={[ROTOR_T * 0.5, 0.5, 0.5]} />
            <meshBasicMaterial color={color} />
          </mesh>
        ))}
      </group>
      <group ref={coreRef}>
        <Dots half={ROTOR_T / 2} color={color} />
        <WireLines arr={wires} color={color} opacity={0.35} />
      </group>
      {!fixed && (
        <sprite position={[0, ROTOR_R + 1.6, 0]} scale={[3.4, 1.9, 1]} renderOrder={10}>
          <spriteMaterial
            map={badgeTexture(
              indexLetter(position) + (stepped ? '↻' : ''),
              color,
              theme === 'light' ? 'rgba(255,255,255,.9)' : 'rgba(15,23,42,.88)',
            )}
            depthTest={false}
            transparent
          />
        </sprite>
      )}
    </group>
  )
})

export const EntryWheel = memo(function EntryWheel({
  n,
  palette,
}: {
  n: number
  palette: ScenePalette
}) {
  const { etwX } = layout(n)
  return (
    <group position={[etwX, AXIS_Y, AXIS_Z]}>
      <Disc radius={ROTOR_R - 0.3} length={0.7} palette={palette} />
      <Dots half={0.1} color={palette.ink} />
    </group>
  )
})

export const ReflectorBody = memo(function ReflectorBody({
  n,
  wiring,
  palette,
}: {
  n: number
  wiring: string
  palette: ScenePalette
}) {
  const { reflectorX } = layout(n)
  const arr = useMemo(() => {
    const a: number[] = []
    const w = [...wiring].map((c) => ALPHABET.indexOf(c))
    w.forEach((to, from) => {
      if (to < from) return
      const p = contactPos(0, from)
      const q = contactPos(0, to)
      a.push(
        ROTOR_T / 2,
        p.y - AXIS_Y,
        p.z - AXIS_Z,
        ROTOR_T / 2 - 0.9,
        q.y - AXIS_Y,
        q.z - AXIS_Z,
      )
    })
    return new Float32Array(a)
  }, [wiring])
  return (
    <group position={[reflectorX, AXIS_Y, AXIS_Z]}>
      <Disc
        radius={ROTOR_R}
        length={ROTOR_T}
        palette={palette}
        color="#c026d3"
        opacity={0.1}
      />
      <WireLines arr={arr} color="#c026d3" opacity={0.4} />
      <Dots half={ROTOR_T / 2 - 0.0} color="#c026d3" />
    </group>
  )
})

/** Eje y soportes del compartimento de rotores. */
export function RotorAxis({ n, palette }: { n: number; palette: ScenePalette }) {
  const { reflectorX, etwX } = layout(n)
  const len = etwX - reflectorX + PITCH
  return (
    <mesh
      position={[(reflectorX + etwX) / 2, AXIS_Y, AXIS_Z]}
      rotation={[0, 0, Math.PI / 2]}
    >
      <cylinderGeometry args={[0.25, 0.25, len, 8]} />
      <meshBasicMaterial color={palette.faint} transparent opacity={0.6} />
    </mesh>
  )
}
