import type { SBoxStep } from '@/features/des/engine/des'
import { SBOXES } from '@/features/des/engine/tables'
import { cn } from '@/lib/utils'

const COLUMNS = Array.from({ length: 16 }, (_, i) => i)

export function SBoxTable({ box, step }: { box: number; step: SBoxStep }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-center font-mono text-xs">
        <caption className="mb-1 text-left font-sans text-muted-foreground">
          S{box + 1}: entrada {step.input.join('')} → fila {step.row} (bits 1 y 6),
          columna {step.column} (bits 2 a 5) → {step.value} = {step.output.join('')}
        </caption>
        <thead>
          <tr className="text-muted-foreground">
            <th className="border px-1" />
            {COLUMNS.map((c) => (
              <th key={c} className={cn('border px-1', c === step.column && 'bg-accent')}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[0, 1, 2, 3].map((row) => (
            <tr key={row}>
              <th
                className={cn(
                  'border px-1 text-muted-foreground',
                  row === step.row && 'bg-accent',
                )}
              >
                {row}
              </th>
              {COLUMNS.map((column) => (
                <td
                  key={column}
                  className={cn(
                    'border px-1',
                    (row === step.row || column === step.column) && 'bg-accent/60',
                    row === step.row &&
                      column === step.column &&
                      'bg-primary font-bold text-primary-foreground',
                  )}
                >
                  {SBOXES[box][row * 16 + column]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
