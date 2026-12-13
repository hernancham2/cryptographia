import { useSelector } from '@tanstack/react-store'
import {
  Cable,
  CircleDot,
  Cpu,
  Disc3,
  Keyboard,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Undo2,
} from 'lucide-react'
import { useEffect, useRef } from 'react'
import { stepColor } from '@/features/rotor-machines/scene3d/layout'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { describeStep } from '@/features/rotor-machines/engine/describe'
import { indexLetter } from '@/features/rotor-machines/engine/machine'
import type { SignalStep } from '@/features/rotor-machines/engine/machine'
import {
  jumpToLetter,
  patchUi,
  stepsOf,
  uiStore,
  useResult,
} from '@/features/rotor-machines/store'
import type { UiState } from '@/features/rotor-machines/store'
import { cn } from '@/lib/utils'

const SPEEDS = [
  { value: '0.5', label: 'Lento' },
  { value: '1', label: 'Normal' },
  { value: '2', label: 'Rápido' },
  { value: '4', label: 'Muy rápido' },
]

function Toggle({
  label,
  field,
}: {
  label: string
  field: keyof Pick<UiState, 'showPath' | 'stepAnimation' | 'autoAdvance'>
}) {
  const checked = useSelector(uiStore, (s) => s[field])
  return (
    <label className="flex items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground">
      <Switch
        size="sm"
        checked={checked}
        onCheckedChange={(v) => patchUi({ [field]: v })}
      />
      {label}
    </label>
  )
}

/** Pasos por segundo a velocidad "Normal". */
const BASE_RATE = 1.4

const ICONS: Record<SignalStep['kind'], typeof Keyboard> = {
  keyboard: Keyboard,
  'plugboard-in': Cable,
  'rotor-in': Disc3,
  reflector: CircleDot,
  'rotor-out': Undo2,
  'plugboard-out': Cable,
  lamp: Lightbulb,
}

/** Bucle de animación: avanza `phase` mientras `playing` esté activo. */
function usePlayback(letters: number, steps: number) {
  const lettersRef = useRef(letters)
  const stepsRef = useRef(steps)
  useEffect(() => {
    lettersRef.current = letters
    stepsRef.current = steps
  })
  const playing = useSelector(uiStore, (s) => s.playing)

  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const ui = uiStore.state
      const total = stepsRef.current
      const next = (ui.phase ?? 0) + dt * BASE_RATE * ui.speed
      if (next < total) {
        patchUi({ phase: next })
      } else if (ui.autoAdvance && ui.cursor < lettersRef.current - 1) {
        patchUi({ cursor: ui.cursor + 1, phase: 0 })
      } else {
        patchUi({ phase: null, playing: false })
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])
}

export function startEncryption() {
  const ui = uiStore.state
  if (ui.stepAnimation) patchUi({ phase: 0, playing: true })
  else patchUi({ phase: null, playing: false })
}

export function StepPlayer() {
  const { traces, config } = useResult()
  const cursor = useSelector(uiStore, (s) => s.cursor)
  const phase = useSelector(uiStore, (s) => s.phase)
  const playing = useSelector(uiStore, (s) => s.playing)
  const speed = useSelector(uiStore, (s) => s.speed)
  const trace = traces[Math.min(cursor, traces.length - 1)]
  const total = stepsOf(config)
  usePlayback(traces.length, total)

  const active = phase === null ? -1 : Math.min(total - 1, Math.floor(phase))
  const sliderValue = phase === null ? total : phase

  const togglePlay = () => {
    if (playing) patchUi({ playing: false })
    else patchUi({ phase: phase === null || phase >= total ? 0 : phase, playing: true })
  }

  return (
    <section
      id="paso-a-paso"
      className="flex min-w-0 flex-col gap-2 border-t bg-card p-3"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="font-display text-base font-semibold">Paso a paso</h2>
        <Button
          size="icon"
          aria-label={playing ? 'Pausar' : 'Reproducir'}
          onClick={togglePlay}
          disabled={!trace}
        >
          {playing ? <Pause /> : <Play />}
        </Button>
        <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">
          {trace
            ? `${cursor + 1}/${traces.length} · ${trace.input}→${trace.output}`
            : '—'}
        </span>
        <Slider
          className="min-w-40 flex-1"
          min={0}
          max={total}
          step={0.01}
          value={[sliderValue]}
          aria-label="Progreso de la señal"
          onValueChange={(v) => {
            const value = Array.isArray(v) ? v[0] : v
            patchUi({ phase: value >= total ? null : value, playing: false })
          }}
        />
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            aria-label="Letra anterior"
            disabled={cursor <= 0}
            onClick={() => jumpToLetter(cursor - 1, traces.length)}
          >
            <SkipBack />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Letra siguiente"
            disabled={cursor >= traces.length - 1}
            onClick={() => jumpToLetter(cursor + 1, traces.length)}
          >
            <SkipForward />
          </Button>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Select
            value={String(speed)}
            items={SPEEDS}
            onValueChange={(v) => v && patchUi({ speed: Number(v) })}
          >
            <SelectTrigger size="sm" className="w-28" aria-label="Velocidad">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SPEEDS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => patchUi({ phase: 0, playing: false, cursor: 0 })}
        >
          <RotateCcw /> Reiniciar
        </Button>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Toggle label="Trayecto" field="showPath" />
          <Toggle label="Animar" field="stepAnimation" />
          <Toggle label="Auto-avance" field="autoAdvance" />
        </div>
      </div>

      <ol className="flex gap-2 overflow-x-auto pb-1" aria-label="Pasos del recorrido">
        {trace?.steps.map((s, i) => {
          const info = describeStep(s)
          const Icon = ICONS[s.kind] ?? Cpu
          const color = stepColor(s, config.rotors.length)
          return (
            <li key={i} className="shrink-0">
              <button
                type="button"
                onClick={() => patchUi({ phase: i + 0.999, playing: false })}
                className={cn(
                  'flex h-full w-[148px] flex-col gap-1.5 rounded-lg border bg-background/60 p-2 text-left transition-colors hover:bg-accent/60',
                  active === i && 'border-primary bg-accent ring-1 ring-primary/50',
                )}
              >
                <span className="flex items-center gap-1.5 text-xs font-semibold">
                  <span
                    className="grid size-5 shrink-0 place-items-center rounded-full text-[10px] text-white"
                    style={{ background: color }}
                  >
                    {i + 1}
                  </span>
                  <span className="truncate">{info.title}</span>
                </span>
                <span
                  className="flex items-center justify-between gap-1"
                  style={{ color }}
                >
                  <Icon className="size-5" strokeWidth={1.5} />
                  <span className="font-mono text-sm font-bold">
                    {s.kind === 'keyboard' || s.kind === 'lamp'
                      ? indexLetter(s.to)
                      : `${indexLetter(s.from)}→${indexLetter(s.to)}`}
                  </span>
                </span>
                <span className="line-clamp-3 text-[11px] leading-snug text-muted-foreground">
                  {info.description}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
