import { Link } from '@tanstack/react-router'
import { Cog } from 'lucide-react'
import { getSimulator } from '@/catalog/simulators'
import type { SimulatorId } from '@/catalog/simulators'
import { useThemeSync } from '@/lib/theme'
import { ThemeToggle } from './ThemeToggle'

export function SimulatorHeader({ id }: { id: SimulatorId }) {
  const simulator = getSimulator(id)
  useThemeSync()
  return (
    <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b bg-card/60 px-5 py-2">
      <Link to="/" className="flex items-center gap-3">
        <Cog className="size-7 text-primary" strokeWidth={1.4} />
        <span className="font-display text-2xl font-semibold tracking-wide">
          {simulator.title}
        </span>
      </Link>
      <div className="hidden border-l pl-5 md:block">
        <p className="text-sm font-semibold uppercase tracking-wide">
          Simulador interactivo
        </p>
        <p className="text-xs text-muted-foreground">{simulator.tagline}</p>
      </div>
      <nav className="ml-auto flex items-center gap-1 text-sm">
        <Link
          to="/"
          className="rounded-md px-3 py-1.5 font-medium text-muted-foreground hover:text-foreground"
        >
          Inicio
        </Link>
        <Link
          to={simulator.to}
          className="rounded-md px-3 py-1.5 font-semibold underline decoration-2 underline-offset-8"
        >
          Simulador
        </Link>
        {'pages' in simulator &&
          simulator.pages.map((page) => (
            <Link
              key={page.to}
              to={page.to}
              className="rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground"
            >
              {page.label}
            </Link>
          ))}
        <ThemeToggle />
      </nav>
    </header>
  )
}
