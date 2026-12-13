import { SIZES } from '@/features/lorenz/engine/machine'
import type { Group, Model, Positions, Wheels } from '@/features/lorenz/engine/machine'
import { cn } from '@/lib/utils'
import { GREEK } from './StepDetail'

const GROUPS: { id: Group; title: string; text: string }[] = [
  { id: 'chi', title: 'Ruedas χ (chi)', text: 'Avanzan con cada carácter.' },
  { id: 'psi', title: 'Ruedas ψ (psi)', text: 'Avanzan solo cuando lo manda el motor.' },
  { id: 'mu', title: 'Ruedas motoras (μ)', text: 'Deciden cuándo se mueven las ψ.' },
]

const wheelName = (model: Model, group: Group, i: number) => {
  if (group !== 'mu') return `${GREEK[group]}${i + 1}`
  return model === 'practice' ? 'Motor' : `μ${SIZES.mu[i]}`
}

export function WheelsPanel({
  model,
  wheels,
  positions,
  onToggle,
}: {
  model: Model
  wheels: Wheels
  /** Posiciones del carácter seleccionado. */
  positions: Positions
  onToggle: (group: Group, wheel: number, pin: number) => void
}) {
  return (
    <>
      <p className="max-w-3xl text-sm text-muted-foreground">
        Cada casilla es una leva: rellena vale 1 y vacía vale 0. El marco señala la
        posición del carácter seleccionado. Pulsa una leva para cambiarla.
        {model === 'practice' &&
          ' La práctica agrupa las cinco ruedas de cada tipo en una sola tabla.'}
      </p>
      {GROUPS.map((group) => (
        <section key={group.id} className="space-y-3 rounded-lg border bg-card p-4">
          <h3 className="font-display text-base font-semibold">
            {group.title}
            <span className="ml-2 font-sans text-xs font-normal text-muted-foreground">
              {group.text}
            </span>
          </h3>
          {wheels[group.id].map((wheel, i) => {
            const name = wheelName(model, group.id, i)
            return (
              <div key={i} className="flex items-start gap-3">
                <p className="w-24 shrink-0 text-xs font-semibold">
                  {name}
                  <span className="ml-1 font-normal text-muted-foreground">
                    ({wheel.length})
                  </span>
                </p>
                <div className="flex flex-wrap gap-0.5">
                  {wheel.map((pin, p) => (
                    <button
                      key={p}
                      type="button"
                      aria-label={`${name}, leva ${p}: ${pin}`}
                      aria-pressed={pin === 1}
                      title={`Posición ${p}`}
                      onClick={() => onToggle(group.id, i, p)}
                      className={cn(
                        'size-5 rounded-sm border font-mono text-[10px]',
                        pin ? 'bg-primary text-primary-foreground' : 'bg-background',
                        positions[group.id][i] === p &&
                          'ring-2 ring-brass ring-offset-1 ring-offset-card',
                      )}
                    >
                      {pin}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </section>
      ))}
    </>
  )
}
