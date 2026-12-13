/** El disco: anillo exterior fijo e interior girado `offset` puestos. */
import { OUTER, innerAt } from '@/features/polyalphabetic/engine/alberti'
import { cn } from '@/lib/utils'

// Redondeado: servidor y navegador pueden diferir en el último decimal.
const round = (value: number) => Math.round(value * 100) / 100

const place = (position: number, radius: number) => {
  const angle = (position / OUTER.length) * 2 * Math.PI - Math.PI / 2
  return { x: round(radius * Math.cos(angle)), y: round(radius * Math.sin(angle)) }
}

export function AlbertiDisk({
  offset,
  index,
  active,
}: {
  offset: number
  index: string
  /** Posición (0–23) de la pareja que se está usando. */
  active?: number
}) {
  return (
    <svg
      viewBox="-105 -105 210 210"
      className="mx-auto w-full max-w-md fill-current font-mono"
      role="img"
      aria-label="Disco de Alberti"
    >
      <circle r={102} className="fill-background stroke-foreground/50" />
      <circle r={76} className="fill-card stroke-foreground/50" />
      <circle r={50} className="fill-background stroke-foreground/30" />
      {active !== undefined && (
        <>
          <circle
            {...{ cx: place(active, 88).x, cy: place(active, 88).y }}
            r={10}
            className="fill-brass/40"
          />
          <circle
            {...{ cx: place(active, 63).x, cy: place(active, 63).y }}
            r={10}
            className="fill-brass/40"
          />
        </>
      )}
      {Array.from(OUTER, (capital, position) => {
        const small = innerAt(position, offset)
        return (
          <g key={capital}>
            <text
              {...place(position, 88)}
              textAnchor="middle"
              dy="0.35em"
              fontSize={11}
              fontWeight={700}
            >
              {capital}
            </text>
            <text
              {...place(position, 63)}
              textAnchor="middle"
              dy="0.35em"
              fontSize={11}
              className={cn(small === index && 'fill-stamp font-bold')}
            >
              {small}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
