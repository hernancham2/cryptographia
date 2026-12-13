/** Las dos rejillas y las dos aspas de las que salen los símbolos. */
import { cn } from '@/lib/utils'

interface Props {
  letters: string
  dot?: boolean
  active?: string
}

function Grid({ letters, dot, active }: Props) {
  return (
    <div className="grid grid-cols-3">
      {Array.from(letters, (letter, i) => (
        <span
          key={letter}
          className={cn(
            'flex size-12 flex-col items-center justify-center border-foreground/60 font-mono',
            i % 3 < 2 && 'border-r-2',
            i < 6 && 'border-b-2',
            letter === active && 'bg-primary text-primary-foreground',
          )}
        >
          {letter}
          {dot && <span className="size-1.5 rounded-full bg-current" />}
        </span>
      ))}
    </div>
  )
}

/** Posición de las letras arriba, izquierda, derecha y abajo del aspa. */
const PLACES = [
  [20, 8],
  [6, 22],
  [34, 22],
  [20, 36],
]

function Cross({ letters, dot, active }: Props) {
  return (
    <svg
      viewBox="0 0 40 40"
      className="size-36 fill-current font-mono"
      aria-label={letters}
    >
      <path d="M4 4 L36 36 M36 4 L4 36" className="fill-none stroke-foreground/60" />
      {Array.from(letters, (letter, i) => {
        const [x, y] = PLACES[i]
        return (
          <text
            key={letter}
            x={x}
            y={y}
            fontSize={5}
            textAnchor="middle"
            className={cn(letter === active && 'fill-brass font-bold')}
          >
            {letter}
            {dot && ' •'}
          </text>
        )
      })}
    </svg>
  )
}

export function PigpenKey({ active }: { active?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Grid letters="ABCDEFGHI" active={active} />
      <Grid letters="JKLMNOPQR" dot active={active} />
      <Cross letters="STUV" active={active} />
      <Cross letters="WXYZ" dot active={active} />
    </div>
  )
}
