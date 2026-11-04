import { createFileRoute, Link } from '@tanstack/react-router'
import { useSelector } from '@tanstack/react-store'
import {
  ArrowRight,
  Cog,
  Eye,
  Globe,
  Moon,
  Printer,
  Search,
  Sun,
  Waypoints,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useThemeSync } from '@/components/enigma/AppHeader'
import { CipherDisc } from '@/components/home/CipherDisc'
import { Button } from '@/components/ui/button'
import { ALL_METHODS, AVAILABLE_COUNT, CATEGORIES } from '@/lib/methods'
import type { Method } from '@/lib/methods'
import { patchUi, uiStore } from '@/lib/enigma/store'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/')({ component: Home })

const plain = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

const SIMULATORS = [
  {
    name: 'Enigma',
    era: 'Alemania · 1918',
    text: 'Tres o cuatro rotores, reflector y plugboard. Cifra un mensaje y recorre el circuito dentro del modelo 3D.',
    icon: Waypoints,
    to: '/enigma' as const,
  },
  {
    name: 'Typex',
    era: 'Reino Unido · 1937',
    text: 'Rotores de cinco muescas, estatores, plugboard de un solo sentido y un reflector que se reconfigura con cordones.',
    icon: Printer,
    to: '/typex' as const,
  },
]

function Header() {
  const theme = useSelector(uiStore, (s) => s.theme)
  useThemeSync()
  return (
    <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-2.5">
        <Link to="/" className="flex items-center gap-2.5">
          <Cog className="size-6 text-brass" strokeWidth={1.6} />
          <span className="font-display text-lg font-semibold tracking-[0.18em]">
            CRYPTOGRAPHIA
          </span>
        </Link>
        <nav className="ml-auto flex items-center gap-1 text-sm">
          <a
            href="#indice"
            className="hidden rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground sm:block"
          >
            Índice
          </a>
          <Link
            to="/enigma"
            className="hidden rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground sm:block"
          >
            Enigma
          </Link>
          <Link
            to="/typex"
            className="hidden rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground sm:block"
          >
            Typex
          </Link>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Cambiar tema"
            onClick={() => patchUi({ theme: theme === 'dark' ? 'light' : 'dark' })}
          >
            {theme === 'dark' ? <Sun /> : <Moon />}
          </Button>
        </nav>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="cover relative overflow-hidden border-b">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
        <div className="space-y-7">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
            <span className="h-px w-10 bg-brass" />
            Archivo de criptología
          </p>
          <h1 className="font-display text-5xl font-semibold leading-[1.02] sm:text-6xl lg:text-7xl">
            Aprende criptografía <span className="italic text-brass">viéndola</span>{' '}
            funcionar
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            De la escítala espartana a la Enigma: una colección de métodos de cifrado
            explicados paso a paso, con su historia y sus curiosidades. Todo se ejecuta en
            tu navegador.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" render={<Link to="/enigma" />}>
              Abrir la Enigma <ArrowRight />
            </Button>
            <Button size="lg" variant="outline" render={<Link to="/typex" />}>
              Probar el Typex
            </Button>
            <Button size="lg" variant="ghost" render={<a href="#indice" />}>
              Ver el índice
            </Button>
          </div>
          <dl className="grid max-w-md grid-cols-3 gap-4 border-t pt-5">
            {[
              [String(ALL_METHODS.length), 'métodos en el índice'],
              [String(AVAILABLE_COUNT), 'simuladores listos'],
              ['3D', 'con el circuito a la vista'],
            ].map(([n, label]) => (
              <div key={label}>
                <dt className="font-display text-3xl font-semibold">{n}</dt>
                <dd className="text-xs leading-snug text-muted-foreground">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div
            className="absolute -inset-6 rounded-full bg-brass/10 blur-3xl"
            aria-hidden
          />
          <CipherDisc className="relative w-full text-primary drop-shadow-[0_18px_30px_rgba(20,30,50,0.28)]" />
          <div
            className="absolute -right-2 top-4 -rotate-12 rounded-sm border-2 border-stamp px-3 py-1 font-display text-sm font-bold uppercase tracking-[0.3em] text-stamp opacity-85"
            aria-hidden
          >
            Secreto
          </div>
        </div>
      </div>
    </section>
  )
}

/** Franja de telegrama cifrado: ambiente de época, sin función. */
function Ticker() {
  const text =
    'VCRTU NYJVA MBBMK YTJDJ KWPXR TXJQS FNPBW YJJCO ECZSS HLDZP EQSZA OAIMF AINUU BNJEV ZQHBE IBZEH RMGVU YSLBE SPLKK JKIRN '
  return (
    <div
      className="overflow-hidden border-b bg-primary py-2 font-mono text-xs tracking-[0.35em] text-primary-foreground/80"
      aria-hidden
    >
      <p className="whitespace-nowrap">{text.repeat(4)}</p>
    </div>
  )
}

function Simulators() {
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
          Configúralos como las máquinas originales y sigue la señal letra por letra.
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {SIMULATORS.map((s) => {
          const Icon = s.icon
          return (
            <Link
              key={s.name}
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
                <h3 className="font-display text-3xl font-semibold">{s.name}</h3>
                <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                  {s.text}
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
    </section>
  )
}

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

function Index() {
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

function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-5 py-6 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Globe className="size-3.5" /> Todo se ejecuta en tu navegador
        </span>
        <span className="flex items-center gap-1.5">
          <Eye className="size-3.5" /> Hecho para aprender cómo funcionan, no para
          proteger secretos
        </span>
        <span className="ml-auto font-display tracking-[0.2em]">CRYPTOGRAPHIA</span>
      </div>
    </footer>
  )
}

function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <Hero />
      <Ticker />
      <Simulators />
      <Index />
      <Footer />
    </div>
  )
}
