/** Vistas de Atbash, César y Afín: alfabeto y fuerza bruta. */
import { Button } from '@/components/ui/button'
import { transform } from '@/features/monoalphabetic/engine/substitution'
import { cn } from '@/lib/utils'
import { Panel } from '@/components/workbench/Workbench'

export function AlphabetTable({
  from,
  to,
  active,
}: {
  from: string
  to: string[]
  active?: string
}) {
  return (
    <div className="flex flex-wrap gap-1">
      {Array.from(from, (letter, i) => (
        <div
          key={letter}
          className={cn(
            'flex w-8 flex-col items-center rounded-md border bg-background py-1 font-mono text-sm',
            letter === active && 'border-primary bg-primary text-primary-foreground',
          )}
        >
          <span>{letter}</span>
          <span className="text-[10px] opacity-60">{i}</span>
          <span className="font-semibold">{to[i]}</span>
        </div>
      ))}
    </div>
  )
}

export function BruteForce({
  cipher,
  alphabet,
  shift,
  onPick,
}: {
  cipher: string
  alphabet: string
  shift: number
  onPick: (shift: number) => void
}) {
  return (
    <Panel title="Todas las claves posibles">
      <ul className="divide-y">
        {Array.from(alphabet, (_, k) => (
          <li key={k} className="flex items-center gap-3 py-1">
            <Button
              size="xs"
              variant={k === shift ? 'default' : 'outline'}
              className="w-10 shrink-0 font-mono"
              aria-label={`Usar el desplazamiento ${k}`}
              onClick={() => onPick(k)}
            >
              {k}
            </Button>
            <span className="truncate font-mono text-xs">
              {
                transform(cipher, { method: 'caesar', shift: k }, alphabet, 'decrypt')
                  .output
              }
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
