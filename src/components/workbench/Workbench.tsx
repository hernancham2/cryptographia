/** Piezas comunes de los simuladores de texto: panel lateral y área de trabajo. */
import { Check, Copy, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import type { Direction } from '@/lib/alphabet'
import type { Stepper } from './useStepper'

export const MAX_MESSAGE = 400

export function Workbench({
  sidebar,
  toolbar,
  children,
}: {
  sidebar: React.ReactNode
  toolbar: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <main className="grid min-h-0 flex-1 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="flex min-h-0 flex-col gap-4 overflow-y-auto border-r bg-card p-4">
        {sidebar}
      </aside>
      <div className="blueprint flex min-h-0 min-w-0 flex-col">
        <div className="space-y-2 border-b bg-card p-3">{toolbar}</div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">{children}</div>
      </div>
    </main>
  )
}

export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly (readonly [T, string])[]
  onChange: (value: T) => void
}) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as T)}>
      <TabsList className="w-full" aria-label={label}>
        {options.map(([id, text]) => (
          <TabsTrigger key={id} value={id}>
            {text}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}

export function DirectionChoice(props: {
  value: Direction
  onChange: (value: Direction) => void
}) {
  return (
    <Choice
      label="Sentido"
      options={[
        ['encrypt', 'Cifrar'],
        ['decrypt', 'Descifrar'],
      ]}
      {...props}
    />
  )
}

export function MessageField({
  label,
  value,
  onChange,
  id = 'message',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  id?: string
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <Textarea
        id={id}
        value={value}
        maxLength={MAX_MESSAGE}
        spellCheck={false}
        onChange={(e) => onChange(e.target.value)}
        className="max-h-40 min-h-20 font-mono text-xs"
      />
    </div>
  )
}

export function Result({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // portapapeles no disponible
    }
  }
  return (
    <div className="space-y-1.5">
      <h2 className="text-sm font-semibold">Resultado</h2>
      <output className="block max-h-40 min-h-16 overflow-y-auto rounded-lg border bg-background/60 p-2 font-mono text-xs break-all whitespace-pre-wrap">
        {text}
      </output>
      <Button variant="outline" size="sm" onClick={copy} disabled={!text}>
        {copied ? <Check /> : <Copy />} {copied ? 'Copiado' : 'Copiar'}
      </Button>
    </div>
  )
}

/** Vista activa, controles de reproducción y una ficha por cada letra del mensaje. */
export function Toolbar<T extends string>({
  view,
  views,
  onView,
  letters,
  stepper,
}: {
  view: T
  views: readonly (readonly [T, string])[]
  onView: (view: T) => void
  letters: string[]
  stepper: Stepper
}) {
  const { current, atEnd, playing, select, toggle } = stepper
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <div>
          <Choice label="Vista" value={view} options={views} onChange={onView} />
        </div>
        <Button
          size="icon"
          aria-label={playing ? 'Pausar' : 'Reproducir'}
          disabled={letters.length < 2}
          onClick={toggle}
        >
          {playing ? <Pause /> : <Play />}
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Letra anterior"
          disabled={current <= 0}
          onClick={() => select(current - 1)}
        >
          <SkipBack />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Letra siguiente"
          disabled={atEnd}
          onClick={() => select(current + 1)}
        >
          <SkipForward />
        </Button>
      </div>
      <div className="flex max-h-20 flex-wrap gap-1 overflow-y-auto">
        {letters.map((letter, i) => (
          <Button
            key={i}
            size="xs"
            variant={i === current ? 'default' : 'outline'}
            aria-label={`Letra ${i + 1}: ${letter}`}
            onClick={() => select(i)}
            className="min-w-7 font-mono"
          >
            {letter}
          </Button>
        ))}
      </div>
    </>
  )
}

export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 rounded-lg border bg-card p-4">
      <h3 className="font-display text-base font-semibold">{title}</h3>
      {children}
    </section>
  )
}

export function Empty() {
  return (
    <p className="p-8 text-center text-sm text-muted-foreground">
      Escribe un mensaje para ver cómo se cifra letra a letra.
    </p>
  )
}

export function Slider({
  label,
  value,
  max,
  min = 0,
  onChange,
}: {
  label: string
  value: number
  max: number
  min?: number
  onChange: (value: number) => void
}) {
  return (
    <label className="block space-y-1.5 text-sm font-semibold">
      {label}: <span className="font-mono">{value}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="block w-full accent-primary"
      />
    </label>
  )
}

export function Story({ title, text }: { title: string; text: string[] }) {
  return (
    <Panel title={title}>
      <div className="max-w-3xl space-y-3 text-sm leading-relaxed text-muted-foreground">
        {text.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </Panel>
  )
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}) {
  return (
    <label className="block space-y-1.5 text-sm font-semibold">
      {label}
      <input
        value={value}
        placeholder={placeholder}
        maxLength={MAX_MESSAGE}
        spellCheck={false}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full rounded-md border bg-background px-2 font-mono text-xs font-normal uppercase outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
      />
    </label>
  )
}

export function Warning({ children }: { children: React.ReactNode }) {
  return <p className="text-xs text-destructive">{children}</p>
}
