import { Line } from '@react-three/drei'
import { useSelector } from '@tanstack/react-store'
import { memo, useMemo } from 'react'
import type { LetterTrace } from '@/features/rotor-machines/engine/machine'
import { uiStore } from '@/features/rotor-machines/store'
import { buildSignalPath, slicePolyline } from './layout'
import type { PathPiece } from './layout'

const Piece = memo(function Piece({ piece, width }: { piece: PathPiece; width: number }) {
  return (
    <Line
      points={piece.points}
      color={piece.color}
      lineWidth={width}
      dashed={piece.back}
      dashSize={0.45}
      gapSize={0.25}
      transparent
      opacity={0.95}
    />
  )
})

/** Recorrido de la señal por el circuito, dibujado progresivamente según la fase. */
export function SignalPath({
  trace,
  rotorCount,
}: {
  trace: LetterTrace
  rotorCount: number
}) {
  const phase = useSelector(uiStore, (s) => s.phase)
  const showPath = useSelector(uiStore, (s) => s.showPath)
  const pieces = useMemo(
    () => buildSignalPath(trace.steps, rotorCount),
    [trace, rotorCount],
  )
  if (!showPath) return null

  const done = phase === null ? pieces.length : Math.min(pieces.length, Math.floor(phase))
  const frac = phase === null ? 0 : phase - Math.floor(phase)
  const current = done < pieces.length ? pieces[done] : null
  const partial = current && frac > 0 ? slicePolyline(current.points, frac) : null

  return (
    <group>
      {pieces.slice(0, done).map((p) => (
        <Piece key={p.stepIndex} piece={p} width={3} />
      ))}
      {current && partial && partial.points.length > 1 && (
        <Line
          points={partial.points}
          color={current.color}
          lineWidth={3.5}
          dashed={current.back}
          dashSize={0.45}
          gapSize={0.25}
        />
      )}
      {partial && (
        <mesh position={partial.head}>
          <sphereGeometry args={[0.55, 16, 12]} />
          <meshBasicMaterial color={current!.color} />
        </mesh>
      )}
    </group>
  )
}
