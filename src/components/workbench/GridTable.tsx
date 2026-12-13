/** La rejilla de una pasada, con la clave encima si la hay. */
import type { Layout } from '@/lib/columnar'
import { cn } from '@/lib/utils'

export function GridTable({
  stage,
  current,
  done,
  hidePending,
}: {
  stage: Layout & { input: string[] }
  /** Posición de la letra que se está siguiendo. */
  current?: number
  /** Posiciones ya recorridas. */
  done: Set<number>
  /** Al descifrar, la rejilla se va rellenando letra a letra. */
  hidePending: boolean
}) {
  return (
    <div className="overflow-auto pb-1">
      <table className="border-separate border-spacing-1 text-center font-mono">
        {stage.header && (
          <thead>
            <tr>
              {stage.header.map((column, i) => (
                <th key={i} className="min-w-9 border-b-2 border-brass pb-1">
                  <span className="block text-base">{column.letter}</span>
                  <span className="block text-xs text-brass">{column.turn}</span>
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {stage.grid.map((line, row) => (
            <tr key={row}>
              {line.map((position, column) =>
                position === null ? (
                  <td key={column} className="size-9 text-muted-foreground/40">
                    ·
                  </td>
                ) : (
                  <td
                    key={column}
                    className={cn(
                      'size-9 rounded-md border bg-background text-base',
                      done.has(position) && 'bg-accent',
                      position === current &&
                        'border-primary bg-primary font-bold text-primary-foreground',
                    )}
                  >
                    {hidePending && !done.has(position) && position !== current
                      ? ''
                      : stage.input[position]}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
