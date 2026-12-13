import { useSelector } from '@tanstack/react-store'
import { Check, Copy, Lock } from 'lucide-react'
import { memo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  MAX_MESSAGE,
  jumpToLetter,
  messageStore,
  patchUi,
  uiStore,
  useResult,
} from '@/features/rotor-machines/store'
import { cn } from '@/lib/utils'
import { startEncryption } from './StepPlayer'

const Panel = ({
  title,
  children,
  className,
}: {
  title: string
  children: React.ReactNode
  className?: string
}) => (
  <section className={cn('flex min-h-0 flex-col gap-2 p-3 not-last:border-b', className)}>
    <h2 className="text-sm font-semibold">{title}</h2>
    {children}
  </section>
)

export function MessagePanel() {
  const message = useSelector(messageStore)
  return (
    <Panel title="Mensaje a encriptar" className="flex-1">
      <div className="relative min-h-0 flex-1">
        <Textarea
          value={message}
          maxLength={MAX_MESSAGE}
          aria-label="Mensaje a encriptar"
          onChange={(e) => {
            messageStore.setState(() => e.target.value)
            patchUi({ cursor: 0, phase: null, playing: false })
          }}
          className="h-full min-h-24 resize-none font-mono text-xs"
        />
        <Button
          size="sm"
          className="absolute bottom-2 right-2"
          onClick={() => {
            patchUi({ cursor: 0 })
            startEncryption()
          }}
        >
          <Lock /> Cifrar
        </Button>
      </div>
      <p className="text-[11px] text-muted-foreground">
        {message.length} / {MAX_MESSAGE} · solo se cifran las letras A–Z (se ignoran
        acentos y símbolos)
      </p>
    </Panel>
  )
}

const CipherLetters = memo(function CipherLetters({
  cipher,
  cursor,
}: {
  cipher: string
  cursor: number
}) {
  const groups: { start: number; text: string }[] = []
  for (let i = 0; i < cipher.length; i += 5)
    groups.push({ start: i, text: cipher.slice(i, i + 5) })
  return (
    <p className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-sm tracking-wider">
      {groups.map((g) => (
        <span key={g.start}>
          {[...g.text].map((ch, k) => {
            const idx = g.start + k
            return (
              <button
                key={idx}
                type="button"
                aria-label={`Letra ${idx + 1}: ${ch}`}
                onClick={() => jumpToLetter(idx, cipher.length)}
                className={cn(
                  'rounded-sm hover:bg-accent',
                  idx === cursor && 'bg-primary text-primary-foreground',
                )}
              >
                {ch}
              </button>
            )
          })}
        </span>
      ))}
    </p>
  )
})

export function CipherPanel() {
  const { cipher } = useResult()
  const cursor = useSelector(uiStore, (s) => s.cursor)
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cipher.match(/.{1,5}/g)?.join(' ') ?? '')
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // portapapeles no disponible
    }
  }
  return (
    <Panel title="Texto encriptado" className="flex-1">
      <div className="min-h-24 flex-1 overflow-y-auto rounded-md border bg-background/60 p-2">
        {cipher ? (
          <CipherLetters cipher={cipher} cursor={cursor} />
        ) : (
          <p className="text-xs text-muted-foreground">
            El texto cifrado aparecerá aquí.
          </p>
        )}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-muted-foreground">
          Haz clic en una letra para ver su recorrido.
        </span>
        <Button variant="outline" size="sm" onClick={copy} disabled={!cipher}>
          {copied ? <Check /> : <Copy />} {copied ? 'Copiado' : 'Copiar'}
        </Button>
      </div>
    </Panel>
  )
}
