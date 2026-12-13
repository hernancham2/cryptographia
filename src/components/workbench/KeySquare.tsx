/** Cuadrado de clave numerado, con las casillas de entrada y salida resaltadas. */
import { cn } from '@/lib/utils'

export function KeySquare({
  square,
  input = '',
  output = '',
  labels,
}: {
  square: string
  input?: string
  output?: string
  /** Rótulos de filas y columnas; por defecto, 1, 2, 3… */
  labels?: string
}) {
  const size = Math.sqrt(square.length)
  const numbers = Array.from({ length: size }, (_, i) => i + 1)
  const label = (n: number) => labels?.[n - 1] ?? n
  return (
    <table className="border-separate border-spacing-1 text-center font-mono">
      <tbody>
        <tr className="text-xs text-muted-foreground">
          <th />
          {numbers.map((n) => (
            <th key={n}>{label(n)}</th>
          ))}
        </tr>
        {numbers.map((row) => (
          <tr key={row}>
            <th className="pr-1 text-xs text-muted-foreground">{label(row)}</th>
            {Array.from(square.slice((row - 1) * size, row * size), (c) => (
              <td
                key={c}
                className={cn(
                  'size-10 rounded-md border bg-background text-lg',
                  input.includes(c) &&
                    'border-primary bg-primary text-primary-foreground',
                  output.includes(c) && 'border-brass bg-brass/30 font-bold',
                )}
              >
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
