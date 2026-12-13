import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { GROUPS, SIMULATORS } from '@/catalog/simulators'

export function SimulatorCards() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
            Disponibles ahora
          </p>
          <h2 className="font-display text-3xl font-semibold">Simuladores</h2>
        </div>
        <p className="hidden max-w-sm text-sm text-muted-foreground md:block">
          Configúralos a tu gusto y sigue cada transformación paso a paso.
        </p>
      </div>
      <div className="space-y-10">
        {GROUPS.map((group) => (
          <div key={group.id} id={`simuladores-${group.id}`} className="scroll-mt-16">
            <h3 className="mb-4 border-b pb-2 font-display text-xl font-semibold">
              {group.title}
            </h3>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {SIMULATORS.filter((s) => s.group === group.id).map((s) => {
                const Icon = s.icon
                return (
                  <Link
                    key={s.id}
                    to={s.to}
                    className="group relative overflow-hidden rounded-xl border bg-card p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <Icon
                      className="absolute -right-6 -top-6 size-40 text-brass/10 transition-transform duration-500 group-hover:rotate-12"
                      strokeWidth={1}
                    />
                    <div className="relative space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brass">
                        {s.era}
                      </p>
                      <h4 className="font-display text-3xl font-semibold">{s.name}</h4>
                      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                        {s.summary}
                      </p>
                      <span className="inline-flex items-center gap-1.5 pt-2 text-sm font-semibold">
                        Abrir simulador
                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
