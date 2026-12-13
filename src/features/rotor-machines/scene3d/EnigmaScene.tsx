import { Canvas } from '@react-three/fiber'
import { GizmoHelper, GizmoViewport, OrbitControls } from '@react-three/drei'
import { useSelector } from '@tanstack/react-store'
import { useEffect, useMemo, useRef } from 'react'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useTheme } from '@/lib/theme'
import { ALPHABET, MODELS, ROTORS } from '@/features/rotor-machines/engine/data'
import {
  directedPlugboardMap,
  letterIndex,
  reflectorWiring,
  validDirectedPairs,
  validPlugPairs,
} from '@/features/rotor-machines/engine/machine'
import { configStore, stepsOf, uiStore, useResult } from '@/features/rotor-machines/store'
import type { ModuleId } from '@/features/rotor-machines/store'
import {
  AXIS_Y,
  AXIS_Z,
  BODY,
  ROTOR_R,
  TYPEX_DRUM_X,
  TYPEX_DRUM_Z,
  layout,
  setMachineKind,
} from './layout'
import { PALETTES } from './palette'
import {
  Casing,
  EntryWheel,
  Harness,
  Keyboard,
  Lampboard,
  Plugboard,
  ReflectorBody,
  Rotor,
  RotorAxis,
} from './parts'
import { SignalPath } from './SignalPath'
import { TypexCasing, TypexPlugUnit, TypexPrinters, TypexReflectorUnit } from './typex'
import { labelTexture } from './textures'

// @react-three/fiber 9.x aún usa THREE.Clock (obsoleta en three 0.18x) y avisa en cada carga.
// No es accionable desde aquí: se filtra solo ese mensaje hasta que fiber lo actualice.
if (typeof console !== 'undefined') {
  const warn = console.warn
  console.warn = (...args: unknown[]) => {
    if (typeof args[0] === 'string' && args[0].includes('THREE.Clock')) return
    warn.apply(console, args)
  }
}

type Vec3 = readonly [number, number, number]

const HOME = { position: [60, 48, 76] as Vec3, target: [0, 8, -1] as Vec3 }
const HOME_TYPEX = { position: [88, 72, 104] as Vec3, target: [0, 4, 2] as Vec3 }

/** Encuadre de cámara para cada módulo; el reflector depende del número de rotores. */
function viewFor(
  focus: ModuleId,
  n: number,
  typex: boolean,
): { position: Vec3; target: Vec3 } {
  if (typex && focus === 'lamps') return { position: [0, 52, 62], target: [0, 8, 2] }
  if (typex && focus === 'plugboard')
    return { position: [32, 34, 48], target: [32, 4, 15.5] }
  if (typex && focus === 'reflector')
    return { position: [-32, 42, 44], target: [-32, 4, 16] }
  switch (focus) {
    case 'keyboard':
      return { position: [0, 38, 44], target: [0, 7, 10] }
    case 'lamps':
      return { position: [0, 40, 22], target: [0, 9, 0] }
    case 'plugboard':
      return { position: [0, 8, 50], target: [0, 3.5, BODY.front] }
    case 'rotors': {
      const k = 1 + Math.max(0, n - 3) * 0.14
      return { position: [34 * k, 28 * k, 34 * k], target: [0, AXIS_Y, AXIS_Z] }
    }
    case 'reflector': {
      const x = layout(n).reflectorX
      return { position: [x - 22, AXIS_Y + 10, AXIS_Z + 22], target: [x, AXIS_Y, AXIS_Z] }
    }
    default:
      return typex ? HOME_TYPEX : HOME
  }
}

export const sceneControl: { reset: () => void } = { reset: () => {} }

function Annotation({
  text,
  position,
  ink,
  side = 'left',
}: {
  text: string
  position: [number, number, number]
  ink: string
  side?: 'left' | 'right'
}) {
  const map = useMemo(() => labelTexture(text, ink, side), [text, ink, side])
  return (
    <sprite
      position={position}
      scale={[0.19, 0.036, 1]}
      center={[side === 'left' ? 1 : 0, 0.5]}
      renderOrder={10}
    >
      <spriteMaterial map={map} sizeAttenuation={false} depthTest={false} transparent />
    </sprite>
  )
}

function Machine() {
  const result = useResult()
  const cursor = useSelector(uiStore, (s) => s.cursor)
  const phase = useSelector(uiStore, (s) => s.phase)
  const interior = useSelector(uiStore, (s) => s.showInterior)
  const theme = useTheme()
  const focus = useSelector(uiStore, (s) => s.focus)
  const palette = PALETTES[theme]
  const all = focus === 'all'
  const shows = (...ids: ModuleId[]) => all || ids.includes(focus)
  const { config, traces } = result
  const n = config.rotors.length
  const trace = traces[Math.min(cursor, traces.length - 1)]

  const positions = trace ? trace.positions : config.positions
  const stepped = trace ? trace.stepped : config.positions.map(() => false)
  const total = stepsOf(config)
  const typex = MODELS[config.model].family === 'typex'
  // La geometría de teclas, contactos y cables depende de la máquina; debe fijarse antes que las piezas.
  setMachineKind(typex ? 'typex' : 'enigma')
  const lampOn =
    trace && (phase === null || phase >= total - 1) ? letterIndex(trace.output) : null
  const pressed = trace ? letterIndex(trace.input) : null
  const pairs = useMemo(
    () =>
      typex ? validDirectedPairs(config.plugboard) : validPlugPairs(config.plugboard),
    [typex, config.plugboard],
  )

  const reflector = useMemo(() => reflectorWiring(config), [config])
  const plugForward = useMemo(
    () => directedPlugboardMap(config.plugboard).forward,
    [config.plugboard],
  )

  const activeSockets = useMemo(() => {
    const set = new Set<number>()
    if (trace) {
      for (const s of trace.steps) {
        if (s.kind === 'plugboard-in' || s.kind === 'plugboard-out') {
          set.add(s.from)
          set.add(s.to)
        }
      }
    }
    return set
  }, [trace])

  return (
    <group>
      {all && !typex && <Casing palette={palette} interior={interior} />}
      {all && typex && <TypexCasing palette={palette} interior={interior} />}
      {shows('keyboard') && <Keyboard palette={palette} pressed={pressed} />}
      {shows('lamps') && !typex && <Lampboard palette={palette} lit={lampOn} />}
      {shows('lamps') && typex && (
        <TypexPrinters
          palette={palette}
          typed={pressed === null ? null : ALPHABET[pressed]}
          printed={lampOn === null ? null : ALPHABET[lampOn]}
        />
      )}
      {shows('plugboard') && !typex && (
        <Plugboard palette={palette} pairs={pairs} active={activeSockets} />
      )}
      {shows('plugboard') && typex && (
        <TypexPlugUnit palette={palette} forward={plugForward} />
      )}
      {shows('reflector') && typex && (
        <TypexReflectorUnit palette={palette} wiring={reflector} n={n} />
      )}
      {shows('rotors', 'plugboard') && <Harness palette={palette} n={n} />}
      {shows('rotors', 'reflector') && <RotorAxis palette={palette} n={n} />}
      {shows('reflector') && <ReflectorBody n={n} wiring={reflector} palette={palette} />}
      {shows('rotors') && <EntryWheel n={n} palette={palette} />}
      {shows('rotors') &&
        config.rotors.map((id, slot) => (
          <Rotor
            key={slot}
            slot={slot}
            n={n}
            id={id}
            position={positions[slot]}
            ring={config.rings[slot]}
            palette={palette}
            theme={theme}
            stepped={stepped[slot]}
            fixed={ROTORS[id as keyof typeof ROTORS].fixed}
          />
        ))}
      {trace && <SignalPath trace={trace} rotorCount={n} />}
      {all && !typex && (
        <>
          <Annotation text="Tapa" position={[-8, 30, BODY.back - 6]} ink={palette.ink} />
          <Annotation
            text="Rotores"
            position={[-6, AXIS_Y + ROTOR_R + 1, AXIS_Z]}
            ink={palette.ink}
          />
          <Annotation
            text="Reflector"
            position={[-11, AXIS_Y, AXIS_Z]}
            ink={palette.ink}
          />
          <Annotation
            text="Plugboard"
            position={[-14, 3, BODY.front]}
            ink={palette.ink}
          />
          <Annotation
            text="Teclado"
            position={[13, 7.5, 12]}
            ink={palette.ink}
            side="right"
          />
        </>
      )}{' '}
      {all && typex && (
        <>
          <Annotation
            text="Rotores y estatores"
            position={[-6, AXIS_Y + ROTOR_R + 1, AXIS_Z]}
            ink={palette.ink}
          />
          <Annotation
            text="Reflector"
            position={[-11, AXIS_Y, AXIS_Z]}
            ink={palette.ink}
          />
          <Annotation
            text="Texto claro"
            position={[-TYPEX_DRUM_X - 12, 12, TYPEX_DRUM_Z]}
            ink={palette.ink}
          />
          <Annotation
            text="Texto cifrado"
            position={[TYPEX_DRUM_X + 12, 12, TYPEX_DRUM_Z]}
            ink={palette.ink}
            side="right"
          />
          <Annotation
            text="Plugboard"
            position={[21, 4, 16]}
            ink={palette.ink}
            side="right"
          />
          <Annotation text="Teclado" position={[-15, 8, 14]} ink={palette.ink} />
        </>
      )}
    </group>
  )
}

export function EnigmaScene() {
  const controls = useRef<OrbitControlsImpl>(null)
  const theme = useTheme()
  const autoRotate = useSelector(uiStore, (s) => s.autoRotate)
  const focus = useSelector(uiStore, (s) => s.focus)
  const n = useSelector(configStore, (c) => c.rotors.length)
  const typex = useSelector(configStore, (c) => MODELS[c.model].family === 'typex')

  const home = typex ? HOME_TYPEX : HOME

  useEffect(() => {
    const apply = () => {
      const c = controls.current
      if (!c) return
      const v = viewFor(focus, n, typex)
      c.object.position.set(...v.position)
      c.target.set(...v.target)
      c.update()
    }
    sceneControl.reset = apply
    apply()
  }, [focus, n, typex])

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [...home.position], fov: 32, near: 0.5, far: 400 }}
      gl={{ antialias: true, alpha: true }}
      data-theme={theme}
    >
      <OrbitControls
        ref={controls}
        makeDefault
        target={[...home.target]}
        enableDamping
        autoRotate={autoRotate}
        autoRotateSpeed={1.2}
        minDistance={10}
        maxDistance={220}
      />
      <Machine />
      <GizmoHelper alignment="bottom-right" margin={[56, 56]}>
        <GizmoViewport
          axisColors={['#dc2626', '#16a34a', '#2563eb']}
          labelColor="white"
        />
      </GizmoHelper>
    </Canvas>
  )
}
