import { Link } from '@tanstack/react-router'
import { Cog } from 'lucide-react'
import { GROUPS } from '@/catalog/simulators'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { useThemeSync } from '@/lib/theme'

export function SiteHeader() {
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
            className="hidden rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground xl:block"
          >
            Índice
          </a>
          {GROUPS.map((group) => (
            <a
              key={group.id}
              href={`#simuladores-${group.id}`}
              className="hidden rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground xl:block"
            >
              {group.label}
            </a>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}
