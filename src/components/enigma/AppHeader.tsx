import { Link } from '@tanstack/react-router'
import { useSelector } from '@tanstack/react-store'
import { Cog, Moon, Sun } from 'lucide-react'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { patchUi, uiStore } from '@/lib/enigma/store'

/** Aplica el tema guardado y mantiene la clase `dark` sincronizada con el store. */
export function useThemeSync() {
  const theme = useSelector(uiStore, (s) => s.theme)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('theme')
      if (saved === 'dark' || saved === 'light') patchUi({ theme: saved })
      else if (matchMedia('(prefers-color-scheme: dark)').matches) patchUi({ theme: 'dark' })
    } catch {
      // sin acceso a localStorage: se queda el tema por defecto
    }
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // ignorar
    }
  }, [theme])
}

export function AppHeader({ machine = 'enigma' }: { machine?: 'enigma' | 'typex' }) {
  const isTypex = machine === 'typex'
  const theme = useSelector(uiStore, (s) => s.theme)
  useThemeSync()
  return (
    <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b bg-card/60 px-5 py-2">
      <Link to="/" className="flex items-center gap-3">
        <Cog className="size-7 text-primary" strokeWidth={1.4} />
        <span className="font-display text-2xl font-semibold tracking-wide">{isTypex ? 'TYPEX' : 'ENIGMA'}</span>
      </Link>
      <div className="hidden border-l pl-5 md:block">
        <p className="text-sm font-semibold uppercase tracking-wide">Simulador interactivo</p>
        <p className="text-xs text-muted-foreground">
          {isTypex
            ? 'Explora, configura y comprende el funcionamiento de la máquina Typex.'
            : 'Explora, configura y comprende el funcionamiento de la máquina Enigma.'}
        </p>
      </div>
      <nav className="ml-auto flex items-center gap-1 text-sm">
        <Link
          to="/"
          className="rounded-md px-3 py-1.5 font-medium text-muted-foreground hover:text-foreground"
        >
          Inicio
        </Link>
        <Link
          to={isTypex ? '/typex' : '/enigma'}
          className="rounded-md px-3 py-1.5 font-semibold underline decoration-2 underline-offset-8"
        >
          Simulador
        </Link>
        {!isTypex && (
          <Link
            to="/enigma/info"
            className="rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground"
          >
            Información
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Cambiar tema"
          onClick={() => patchUi({ theme: theme === 'dark' ? 'light' : 'dark' })}
        >
          {theme === 'dark' ? <Sun /> : <Moon />}
        </Button>
      </nav>
    </header>
  )
}
