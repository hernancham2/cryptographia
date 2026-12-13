import {
  Check,
  Copy,
  Dices,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  SYMBOLS,
  codeToSymbol,
  decodeText,
  encodeText,
  parseSymbols,
} from '@/features/lorenz/engine/baudot'
import {
  SIZES,
  createWheels,
  run,
  startPositions,
} from '@/features/lorenz/engine/machine'
import type { Group, Model, Wheels } from '@/features/lorenz/engine/machine'
import { cn } from '@/lib/utils'
import { GREEK, StepDetail, StepTable } from './StepDetail'
import { WheelsPanel } from './WheelsPanel'

const MAX_MESSAGE = 240
const STEP_MS = 1200
const GROUPS: Group[] = ['chi', 'psi', 'mu']
type Direction = 'encrypt' | 'decrypt'

const initial = (model: Model) => {
  const wheels = createWheels(model)
  return { model, wheels, start: startPositions(wheels) }
}

export function LorenzSimulator() {
  const [machine, setMachine] = useState(() => initial('practice'))
  const [direction, setDirection] = useState<Direction>('encrypt')
  const [message, setMessage] = useState('HOLAMUNDO')
  const [view, setView] = useState('steps')
  const [cursor, setCursor] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [copied, setCopied] = useState(false)
  const { model, wheels, start } = machine

  const { steps, output, ignored } = useMemo(() => {
    const encrypting = direction === 'encrypt'
    const parsed = encrypting ? encodeText(message) : parseSymbols(message)
    const result = run(parsed.codes, wheels, start)
    const codes = result.map((s) => s.output)
    return {
      steps: result,
      output: encrypting ? codes.map(codeToSymbol).join('') : decodeText(codes),
      ignored: parsed.ignored,
    }
  }, [direction, message, wheels, start])

  const current = Math.min(cursor, Math.max(0, steps.length - 1))
  const step = steps[current]

  const rewind = () => {
    setCursor(0)
    setPlaying(false)
  }

  const select = (index: number) => {
    setCursor(index)
    setPlaying(false)
  }

  // La salida pasa a ser la entrada: con las mismas ruedas se recupera el mensaje.
  const changeDirection = (next: Direction) => {
    if (next === direction) return
    const symbols = steps.map((s) => codeToSymbol(s.output)).join('')
    setMessage(next === 'decrypt' ? symbols : decodeText(steps.map((s) => s.output)))
    setDirection(next)
    rewind()
  }

  const setStart = (group: Group, index: number, value: number) => {
    const positions = start[group].map((p, i) => (i === index ? value : p))
    // En el modelo de la práctica las cinco ruedas de un grupo son una sola.
    const linked = model === 'practice' ? start[group].map(() => value) : positions
    setMachine({ ...machine, start: { ...start, [group]: linked } })
    rewind()
  }

  const toggle = (group: Group, index: number, pin: number) => {
    const next: Wheels = {
      ...wheels,
      [group]: wheels[group].map((wheel, i) =>
        i === index ? wheel.map((v, p) => (p === pin ? v ^ 1 : v)) : wheel,
      ),
    }
    setMachine({ ...machine, wheels: next })
    rewind()
  }

  const newPins = () => {
    const [seed] = crypto.getRandomValues(new Uint32Array(1))
    setMachine({ ...machine, wheels: createWheels('sz40', seed) })
    rewind()
  }

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      setCursor(current + 1)
      if (current + 2 >= steps.length) setPlaying(false)
    }, STEP_MS)
    return () => clearTimeout(timer)
  }, [playing, current, steps.length])

  const atEnd = current >= steps.length - 1
  const togglePlay = () => {
    if (!playing && atEnd) setCursor(0)
    setPlaying(!playing && steps.length > 1)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // portapapeles no disponible
    }
  }

  return (
    <main className="grid min-h-0 flex-1 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="flex min-h-0 flex-col gap-4 overflow-y-auto border-r bg-card p-4">
        <Tabs value={direction} onValueChange={(v) => changeDirection(v as Direction)}>
          <TabsList className="w-full" aria-label="Sentido">
            <TabsTrigger value="encrypt">Cifrar</TabsTrigger>
            <TabsTrigger value="decrypt">Descifrar</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="space-y-1.5">
          <h2 className="text-sm font-semibold">Modelo</h2>
          <Tabs
            value={model}
            onValueChange={(v) => {
              setMachine(initial(v as Model))
              rewind()
            }}
          >
            <TabsList className="w-full" aria-label="Modelo">
              <TabsTrigger value="practice">Práctica</TabsTrigger>
              <TabsTrigger value="sz40">SZ40 (12 ruedas)</TabsTrigger>
            </TabsList>
          </Tabs>
          <p className="text-xs text-muted-foreground">
            {model === 'practice'
              ? 'Ruedas cortas: χ de periodo 5, ψ de periodo 4 y motor 1, 0, 1.'
              : 'Tamaños reales. Las levas son de ejemplo, no las usadas en la guerra.'}
          </p>
        </div>

        <fieldset className="space-y-1.5">
          <legend className="mb-1.5 text-sm font-semibold">Posiciones iniciales</legend>
          {GROUPS.map((group) => (
            <div key={group} className="flex items-center gap-1.5">
              <span className="w-4 shrink-0 font-semibold">{GREEK[group]}</span>
              {(model === 'practice' ? start[group].slice(0, 1) : start[group]).map(
                (value, i) => {
                  const size = wheels[group][i].length
                  const suffix = model === 'sz40' ? ` de ${size} levas` : ''
                  return (
                    <input
                      key={i}
                      type="number"
                      min={0}
                      max={size - 1}
                      value={value}
                      aria-label={`Posición ${GREEK[group]}${suffix}`}
                      title={`0 a ${size - 1}`}
                      onChange={(e) => {
                        const next = Math.trunc(Number(e.target.value))
                        if (next >= 0 && next < size) setStart(group, i, next)
                      }}
                      className={cn(
                        'h-8 min-w-0 rounded-md border bg-background px-1 text-center font-mono text-xs',
                        model === 'practice' ? 'w-16' : 'w-full',
                      )}
                    />
                  )
                },
              )}
            </div>
          ))}
          {model === 'sz40' && (
            <p className="text-xs text-muted-foreground">
              En μ, primero la de {SIZES.mu[0]} y luego la de {SIZES.mu[1]}.
            </p>
          )}
        </fieldset>

        <div className="space-y-1.5">
          <label htmlFor="lorenz-input" className="text-sm font-semibold">
            {direction === 'encrypt' ? 'Mensaje' : 'Texto cifrado'}
          </label>
          <Textarea
            id="lorenz-input"
            value={message}
            maxLength={MAX_MESSAGE}
            spellCheck={false}
            onChange={(e) => {
              setMessage(e.target.value)
              rewind()
            }}
            className="max-h-40 min-h-20 font-mono text-xs uppercase"
          />
          {ignored > 0 && (
            <p className="text-xs text-destructive">
              {ignored} carácter(es) sin código Baudot: se ignoran.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <h2 className="text-sm font-semibold">Resultado</h2>
          <output className="block max-h-40 min-h-16 overflow-y-auto rounded-lg border bg-background/60 p-2 font-mono text-xs break-all whitespace-pre-wrap">
            {output}
          </output>
          <Button variant="outline" size="sm" onClick={copy} disabled={!output}>
            {copied ? <Check /> : <Copy />} {copied ? 'Copiado' : 'Copiar'}
          </Button>
        </div>

        <div className="space-y-1 border-t pt-3 text-xs leading-relaxed text-muted-foreground">
          <p>
            El texto cifrado usa los 32 códigos: / nulo, 9 espacio, 3 retorno, 4 salto de
            línea, 5 cifras y 8 letras.
          </p>
          <p>Para descifrar hacen falta las mismas levas y posiciones iniciales.</p>
        </div>
      </aside>

      <div className="blueprint flex min-h-0 min-w-0 flex-col">
        <div className="space-y-2 border-b bg-card p-3">
          <div className="flex flex-wrap items-center gap-2">
            <Tabs value={view} onValueChange={(v) => setView(v as string)}>
              <TabsList aria-label="Vista">
                <TabsTrigger value="steps">Paso a paso</TabsTrigger>
                <TabsTrigger value="wheels">Ruedas</TabsTrigger>
                <TabsTrigger value="history">Historia</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button
              size="icon"
              aria-label={playing ? 'Pausar' : 'Reproducir'}
              onClick={togglePlay}
              disabled={steps.length < 2}
            >
              {playing ? <Pause /> : <Play />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Carácter anterior"
              disabled={current <= 0}
              onClick={() => select(current - 1)}
            >
              <SkipBack />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Carácter siguiente"
              disabled={atEnd}
              onClick={() => select(current + 1)}
            >
              <SkipForward />
            </Button>
            {model === 'sz40' && (
              <Button variant="outline" size="sm" onClick={newPins}>
                <Dices /> Nuevas levas
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setMachine(initial(model))
                rewind()
              }}
            >
              <RotateCcw /> Restaurar ruedas
            </Button>
          </div>
          <div className="flex max-h-20 flex-wrap gap-1 overflow-y-auto">
            {steps.map((s, i) => (
              <Button
                key={i}
                size="xs"
                variant={i === current ? 'default' : 'outline'}
                aria-label={`Carácter ${i + 1}: ${SYMBOLS[s.input]}`}
                onClick={() => select(i)}
                className="w-7 font-mono"
              >
                {SYMBOLS[s.input]}
              </Button>
            ))}
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
          {view === 'history' ? (
            <History />
          ) : view === 'wheels' ? (
            <WheelsPanel
              model={model}
              wheels={wheels}
              positions={step?.positions ?? start}
              onToggle={toggle}
            />
          ) : step ? (
            <>
              <StepDetail step={step} model={model} />
              <StepTable
                steps={steps}
                current={current}
                model={model}
                onSelect={select}
              />
            </>
          ) : (
            <p className="p-8 text-center text-sm text-muted-foreground">
              Escribe un mensaje para ver cómo lo cifran las ruedas.
            </p>
          )}
        </div>
      </div>
    </main>
  )
}

function History() {
  return (
    <section className="space-y-3 rounded-lg border bg-card p-4">
      <h3 className="font-display text-base font-semibold">Tunny, Tutte y Colossus</h3>
      <div className="max-w-3xl space-y-3 text-sm leading-relaxed text-muted-foreground">
        <p>
          La Lorenz SZ40/42 («aditamento de cifrado») se conectaba a un teletipo y cifraba
          en línea los mensajes del Alto Mando alemán. En Bletchley Park la llamaron
          Tunny.
        </p>
        <p>
          El 30 de agosto de 1941 un operador repitió un mensaje de unos 4000 caracteres
          con las mismas posiciones, abreviando algunas palabras. Con dos textos bajo la
          misma clave, Bill Tutte dedujo la estructura completa de la máquina sin haberla
          visto.
        </p>
        <p>
          Para automatizar el ataque, el ingeniero Tommy Flowers construyó Colossus, el
          primer ordenador electrónico programable.
        </p>
      </div>
    </section>
  )
}
