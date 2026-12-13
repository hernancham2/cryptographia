import type { Bits } from '@/features/des/engine/des'
import { cn } from '@/lib/utils'

/** Fila de bits agrupados. `marks` resalta las posiciones que cambian en este paso. */
export function BitStrip({
  label,
  hint,
  bits,
  group = 4,
  marks,
}: {
  label: string
  hint?: string
  bits: Bits
  group?: number
  marks?: Bits
}) {
  const groups = Math.ceil(bits.length / group)
  return (
    <div className="space-y-1">
      <p className="text-xs">
        <span className="font-semibold">{label}</span>
        <span className="ml-2 text-muted-foreground">
          {bits.length} bits{hint ? ` · ${hint}` : ''}
        </span>
      </p>
      <p className="flex flex-wrap gap-x-2 gap-y-1 font-mono text-xs">
        {Array.from({ length: groups }, (_, g) => (
          <span key={g} className="flex">
            {bits.slice(g * group, (g + 1) * group).map((bit, k) => (
              <span
                key={k}
                className={cn(
                  'w-[1.3ch] text-center',
                  marks?.[g * group + k] ? 'rounded-sm bg-brass/30 font-bold' : '',
                )}
              >
                {bit}
              </span>
            ))}
          </span>
        ))}
      </p>
    </div>
  )
}
