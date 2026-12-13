import { Eye, Globe } from 'lucide-react'

export function SiteFooter() {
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
