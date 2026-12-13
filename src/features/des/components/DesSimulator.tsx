import { Check, Copy, Dices, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { MAX_INPUT, runDes } from '@/features/des/engine/run'
import type { Chaining, DesInput, Format } from '@/features/des/engine/run'
import { bytesToHex, oddParity, operations, sameDesKey } from '@/features/des/engine/des'
import type { Mode } from '@/features/des/engine/des'
import { cn } from '@/lib/utils'
import { AvalanchePanel } from './AvalanchePanel'
import { FinalStage, InitialStage, KeyStage, RoundStage } from './StageDetail'
import { TripleOverview } from './TripleOverview'

/** Subclaves (PC-1), IP, 16 rondas y FP. */
const STAGES = ['PC-1', 'IP', ...Array.from({ length: 16 }, (_, i) => `R${i + 1}`), 'FP']
/** Posición de la ronda 1 dentro de STAGES. */
const FIRST_ROUND = 2
const LAST = STAGES.length - 1
const STEP_MS = 1500

const FORMATS: { value: Format; label: string }[] = [
  { value: 'text', label: 'Texto' },
  { value: 'hex', label: 'Hex' },
]

function FormatTabs({
  label,
  value,
  onChange,
}: {
  label: string
  value: Format
  onChange: (value: Format) => void
}) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as Format)}>
      <TabsList aria-label={label}>
        {FORMATS.map((f) => (
          <TabsTrigger key={f.value} value={f.value}>
            {f.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}

/** Opciones de clave de Triple DES: qué clave escrita ocupa cada posición. */
const KEY_OPTIONS = {
  '3': [0, 1, 2],
  '2': [0, 1, 0],
  '1': [0, 0, 0],
} as const
type KeyOption = keyof typeof KEY_OPTIONS

const DES_DEFAULTS: DesInput = {
  mode: 'encrypt',
  keys: ['133457799BBCDFF1'],
  keyFormat: 'hex',
  message: 'ATAQUE AL AMANECER',
  format: 'text',
  chaining: 'ecb',
  iv: '1234567890ABCDEF',
}

/** Datos del cálculo manual de la práctica de 3DES. */
const TRIPLE_DEFAULTS: DesInput = {
  ...DES_DEFAULTS,
  keys: ['0123456789ABCDEF', '23456789ABCDEF01', '456789ABCDEF0123'],
  message: '4E6F772069732074',
  format: 'hex',
}

const randomHex = (parity: boolean) => {
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  return bytesToHex(parity ? oddParity(bytes) : bytes)
}

export function DesSimulator({ triple = false }: { triple?: boolean }) {
  const [form, setInput] = useState(triple ? TRIPLE_DEFAULTS : DES_DEFAULTS)
  const [keyOption, setKeyOption] = useState<KeyOption>('3')
  const input = useMemo<DesInput>(
    () =>
      triple ? { ...form, keys: KEY_OPTIONS[keyOption].map((i) => form.keys[i]) } : form,
    [form, keyOption, triple],
  )
  const [view, setView] = useState(triple ? 'ede' : 'steps')
  const [opIndex, setOpIndex] = useState(0)
  const [blockIndex, setBlockIndex] = useState(0)
  const [stage, setStage] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [copied, setCopied] = useState(false)
  const result = useMemo(() => runDes(input), [input])
  const block = result.blocks[Math.min(blockIndex, result.blocks.length - 1)]
  const { mode } = input
  const ops = operations(input.keys.length, mode)
  const op = ops[opIndex]
  const trace = block?.steps[opIndex]
  const schedule = result.subkeys[op.key]

  const update = (patch: Partial<DesInput>) => {
    setInput((prev) => ({ ...prev, ...patch }))
    setBlockIndex(0)
    setPlaying(false)
  }

  const updateKey = (index: number, value: string) =>
    update({ keys: form.keys.map((k, i) => (i === index ? value : k)) })

  /** Abre una de las operaciones DES en el paso a paso. */
  const openOperation = (index: number) => {
    setOpIndex(index)
    setStage(0)
    setView('steps')
  }

  const weakKeys =
    triple &&
    result.keyBytes.length === 3 &&
    (sameDesKey(result.keyBytes[0], result.keyBytes[1]) ||
      sameDesKey(result.keyBytes[1], result.keyBytes[2]))

  // Al cambiar de sentido, la salida pasa a ser la entrada para poder deshacer.
  const changeMode = (next: Mode) => {
    if (next !== mode) update({ mode: next, message: result.output })
  }

  // La reproducción encadena las operaciones: al acabar una sigue con la siguiente.
  const atEnd = stage >= LAST && opIndex >= ops.length - 1

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      if (stage < LAST) {
        setStage(stage + 1)
        if (stage + 1 >= LAST && opIndex >= ops.length - 1) setPlaying(false)
      } else {
        setOpIndex(opIndex + 1)
        setStage(0)
      }
    }, STEP_MS)
    return () => clearTimeout(timer)
  }, [playing, stage, opIndex, ops.length])

  const togglePlay = () => {
    if (!playing && atEnd) {
      setOpIndex(0)
      setStage(0)
    }
    setPlaying(!playing)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.output)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // portapapeles no disponible
    }
  }

  const plainIsInput = mode === 'encrypt'

  return (
    <main className="grid min-h-0 flex-1 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="flex min-h-0 flex-col gap-4 overflow-y-auto border-r bg-card p-4">
        <Tabs value={mode} onValueChange={(v) => changeMode(v as Mode)}>
          <TabsList className="w-full" aria-label="Sentido">
            <TabsTrigger value="encrypt">Cifrar</TabsTrigger>
            <TabsTrigger value="decrypt">Descifrar</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Modo de operación</h2>
            <Tabs
              value={input.chaining}
              onValueChange={(v) => update({ chaining: v as Chaining })}
            >
              <TabsList aria-label="Modo de operación">
                <TabsTrigger value="ecb">ECB</TabsTrigger>
                <TabsTrigger value="cbc">CBC</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          {input.chaining === 'cbc' && (
            <>
              <label htmlFor="des-iv" className="block text-xs font-medium">
                IV (vector de inicialización, hex)
              </label>
              <input
                id="des-iv"
                value={input.iv}
                onChange={(e) => update({ iv: e.target.value })}
                spellCheck={false}
                aria-invalid={Boolean(result.ivError)}
                className="h-9 w-full rounded-lg border bg-background px-2.5 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/60 aria-invalid:border-destructive"
              />
              {result.ivError && (
                <p className="text-xs text-destructive">{result.ivError}</p>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => update({ iv: randomHex(false) })}
              >
                <Dices /> IV aleatorio
              </Button>
            </>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">{triple ? 'Claves' : 'Clave'}</h2>
            <FormatTabs
              label="Formato de la clave"
              value={input.keyFormat}
              onChange={(keyFormat) =>
                update({ keyFormat, keys: form.keys.map(() => '') })
              }
            />
          </div>
          {triple && (
            <Tabs
              value={keyOption}
              onValueChange={(v) => {
                setKeyOption(v as KeyOption)
                setBlockIndex(0)
                setPlaying(false)
              }}
            >
              <TabsList className="w-full" aria-label="Opción de claves">
                <TabsTrigger value="3">3 claves</TabsTrigger>
                <TabsTrigger value="2">2 claves</TabsTrigger>
                <TabsTrigger value="1">1 clave</TabsTrigger>
              </TabsList>
            </Tabs>
          )}
          {input.keys.map((value, i) => (
            <label key={i} className="flex items-center gap-2 text-xs font-semibold">
              <span className={triple ? 'w-5 shrink-0' : 'sr-only'}>
                {triple ? `K${i + 1}` : 'Clave'}
              </span>
              <input
                value={value}
                disabled={triple && KEY_OPTIONS[keyOption][i] !== i}
                onChange={(e) => updateKey(i, e.target.value)}
                spellCheck={false}
                aria-invalid={Boolean(result.keyError)}
                className="h-9 w-full min-w-0 rounded-lg border bg-background px-2.5 font-mono text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:opacity-60 aria-invalid:border-destructive"
              />
            </label>
          ))}
          <p
            className={cn(
              'text-xs',
              result.keyError || weakKeys ? 'text-destructive' : 'text-muted-foreground',
            )}
          >
            {result.keyError ??
              (weakKeys
                ? 'Con dos claves seguidas iguales, dos operaciones se anulan y queda un DES simple.'
                : '64 bits por clave, de los que se usan 56: uno de cada ocho es de paridad.')}
          </p>
          {triple && (
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                update({
                  keyFormat: 'hex',
                  keys: [randomHex(true), randomHex(true), randomHex(true)],
                })
              }
            >
              <Dices /> Generar claves
            </Button>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="des-input" className="text-sm font-semibold">
              {plainIsInput ? 'Mensaje' : 'Texto cifrado (hex)'}
            </label>
            {plainIsInput && (
              <FormatTabs
                label="Formato del mensaje"
                value={input.format}
                onChange={(format) => update({ format, message: '' })}
              />
            )}
          </div>
          <Textarea
            id="des-input"
            value={input.message}
            maxLength={
              plainIsInput && input.format === 'text' ? MAX_INPUT : MAX_INPUT * 3
            }
            spellCheck={false}
            onChange={(e) => update({ message: e.target.value })}
            className="max-h-40 min-h-24 font-mono text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Resultado</h2>
            {!plainIsInput && (
              <FormatTabs
                label="Formato del resultado"
                value={input.format}
                onChange={(format) => update({ format })}
              />
            )}
          </div>
          <output className="block max-h-40 min-h-20 overflow-y-auto rounded-lg border bg-background/60 p-2 font-mono text-xs break-all whitespace-pre-wrap">
            {result.output}
          </output>
          {result.error && <p className="text-xs text-destructive">{result.error}</p>}
          <Button variant="outline" size="sm" onClick={copy} disabled={!result.output}>
            {copied ? <Check /> : <Copy />} {copied ? 'Copiado' : 'Copiar'}
          </Button>
        </div>

        <p className="border-t pt-3 text-xs leading-relaxed text-muted-foreground">
          {input.chaining === 'ecb'
            ? 'En ECB cada bloque se cifra por separado: bloques iguales dan resultados iguales y delatan patrones.'
            : 'En CBC cada bloque depende del anterior. Para descifrar hacen falta la misma clave y el mismo IV.'}{' '}
          El texto se rellena con PKCS#7.{' '}
          {triple
            ? '3DES está en retirada: para sistemas nuevos se usa AES. Úsalo solo para aprender.'
            : 'Una clave de 56 bits se rompe hoy por fuerza bruta: úsalo solo para aprender.'}
        </p>
      </aside>

      <div className="blueprint flex min-h-0 min-w-0 flex-col">
        {block && trace ? (
          <>
            <div className="space-y-2 border-b bg-card p-3">
              <Tabs
                value={view}
                onValueChange={(v) => {
                  setView(v as string)
                  setPlaying(false)
                }}
              >
                <TabsList aria-label="Vista">
                  {triple && <TabsTrigger value="ede">Esquema EDE</TabsTrigger>}
                  <TabsTrigger value="steps">Paso a paso</TabsTrigger>
                  <TabsTrigger value="avalanche">Efecto avalancha</TabsTrigger>
                </TabsList>
              </Tabs>
              <div className="flex flex-wrap items-center gap-2">
                {view === 'steps' && (
                  <>
                    <Button
                      size="icon"
                      aria-label={playing ? 'Pausar' : 'Reproducir'}
                      onClick={togglePlay}
                    >
                      {playing ? <Pause /> : <Play />}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Paso anterior"
                      disabled={stage <= 0}
                      onClick={() => {
                        setStage(stage - 1)
                        setPlaying(false)
                      }}
                    >
                      <SkipBack />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Paso siguiente"
                      disabled={stage >= LAST}
                      onClick={() => {
                        setStage(stage + 1)
                        setPlaying(false)
                      }}
                    >
                      <SkipForward />
                    </Button>
                  </>
                )}
                {result.blocks.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1 text-xs">
                    <span className="ml-2 text-muted-foreground">Bloque</span>
                    {result.blocks.map((_, i) => (
                      <Button
                        key={i}
                        size="xs"
                        variant={block === result.blocks[i] ? 'default' : 'outline'}
                        aria-label={`Bloque ${i + 1}`}
                        onClick={() => setBlockIndex(i)}
                      >
                        {i + 1}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
              {view === 'steps' && ops.length > 1 && (
                <div
                  className="flex flex-wrap gap-1"
                  role="group"
                  aria-label="Operaciones"
                >
                  {ops.map((o, i) => (
                    <Button
                      key={i}
                      size="sm"
                      variant={opIndex === i ? 'default' : 'outline'}
                      aria-pressed={opIndex === i}
                      onClick={() => {
                        setOpIndex(i)
                        setPlaying(false)
                      }}
                    >
                      {i + 1}. {o.mode === 'encrypt' ? 'Cifrar' : 'Descifrar'} con K
                      {o.key + 1}
                    </Button>
                  ))}
                </div>
              )}
              {view === 'steps' && (
                <div className="flex flex-wrap gap-1" role="group" aria-label="Pasos">
                  {STAGES.map((name, i) => (
                    <Button
                      key={name}
                      size="xs"
                      variant={stage === i ? 'default' : 'outline'}
                      aria-current={stage === i ? 'step' : undefined}
                      onClick={() => {
                        setStage(i)
                        setPlaying(false)
                      }}
                    >
                      {name}
                    </Button>
                  ))}
                </div>
              )}
            </div>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
              {view === 'ede' ? (
                <TripleOverview block={block} ops={ops} onOpen={openOperation} />
              ) : view === 'avalanche' ? (
                <AvalanchePanel block={block.input} keys={result.keyBytes} mode={mode} />
              ) : stage === 0 ? (
                <KeyStage keyBytes={result.keyBytes[op.key]} subkeys={schedule} />
              ) : stage === 1 ? (
                <InitialStage
                  trace={trace}
                  chain={opIndex === 0 ? block : undefined}
                  mode={mode}
                />
              ) : stage === LAST ? (
                <FinalStage
                  trace={trace}
                  chain={opIndex === ops.length - 1 ? block : undefined}
                  mode={mode}
                />
              ) : (
                <RoundStage
                  round={trace.rounds[stage - FIRST_ROUND]}
                  subkey={schedule[trace.rounds[stage - FIRST_ROUND].keyIndex - 1]}
                  mode={op.mode}
                />
              )}
            </div>
          </>
        ) : (
          <p className="m-auto p-8 text-sm text-muted-foreground">
            Escribe una clave válida y un mensaje para ver las rondas.
          </p>
        )}
      </div>
    </main>
  )
}
