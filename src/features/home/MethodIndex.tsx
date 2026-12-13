import { Link } from '@tanstack/react-router'
import { ArrowRight, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CATEGORIES } from '@/catalog/methods'
import type { Method } from '@/catalog/methods'
import { cn } from '@/lib/utils'

const plain = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function Entry({ method }: { method: Method }) {
  const body = (
    <>
      <span className={cn('min-w-0', method.to ? 'font-semibold' : 'text-foreground/85')}>
        {method.name}
        {method.note && (
          <span className="ml-2 text-xs font-normal text-muted-foreground">
            {method.note}
          </span>
        )}
      </span>
      <span
        className="mb-1 min-w-4 flex-1 border-b border-dotted border-foreground/25"
        aria-hidden
      />
      {method.to ? (
        <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-brass">
          Abrir <ArrowRight className="size-3.5" />
        </span>
      ) : (
        <span className="shrink-0 text-[11px] italic text-muted-foreground">
          próximamente
        </span>
      )}
    </>
  )
  const base = 'flex items-end gap-2 py-1.5 text-sm'
  return method.to ? (
    <Link to={method.to} className={cn(base, 'rounded px-1 -mx-1 hover:bg-accent')}>
      {body}
    </Link>
  ) : (
    <div className={cn(base, 'opacity-80')}>{body}</div>
  )
}

export function MethodIndex() {
  const [query, setQuery] = useState('')
  const q = plain(query.trim())
  const visible = useMemo(
    () =>
      CATEGORIES.map((c) => ({
        ...c,
        groups: c.groups
          .map((g) => ({
            ...g,
            items: g.items.filter(
              (m) => !q || plain(m.name + ' ' + (m.note ?? '')).includes(q),
            ),
          }))
          .filter((g) => g.items.length > 0),
      })).filter((c) => c.groups.length > 0),
    [q],
  )

  return (
    <section id="indice" className="scroll-mt-16 border-t bg-card/50">
      <div className="mx-auto max-w-6xl px-5 py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              Catálogo
            </p>
            <h2 className="font-display text-3xl font-semibold">Índice de métodos</h2>
          </div>
          <label className="relative block w-full sm:w-72">
            <span className="sr-only">Buscar un método</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar: Vigenère, Playfair…"
              className="h-9 w-full rounded-md border bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            />
          </label>
        </div>

        <nav className="mb-10 flex flex-wrap gap-2" aria-label="Categorías">
          {CATEGORIES.map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              className="rounded-full border bg-background px-3.5 py-1 text-xs font-medium hover:bg-accent"
            >
              <span className="mr-1.5 font-display text-brass">{c.numeral}.</span>
              {c.title.replace('Cifrados ', '').replace(/^./, (m) => m.toUpperCase())}
            </a>
          ))}
        </nav>

        {visible.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Ningún método coincide con «{query}».
          </p>
        )}

        <div className="space-y-12">
          {visible.map((c) => (
            <section key={c.id} id={c.id} className="scroll-mt-20">
              <header className="mb-4 flex items-baseline gap-4 border-b-2 border-primary/70 pb-2">
                <span className="font-display text-4xl font-semibold text-brass">
                  {c.numeral}
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold">{c.title}</h3>
                  <p className="text-sm text-muted-foreground">{c.blurb}</p>
                </div>
              </header>
              <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
                {c.groups.map((g, gi) => (
                  <div key={g.title ?? gi} className={cn(!g.title && 'md:col-span-2')}>
                    {g.title && (
                      <h4 className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                        {g.title}
                      </h4>
                    )}
                    <ul className={cn(!g.title && 'gap-x-10 md:columns-2')}>
                      {g.items.map((m) => (
                        <li key={m.name} className="break-inside-avoid">
                          <Entry method={m} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </section>
  )
}
