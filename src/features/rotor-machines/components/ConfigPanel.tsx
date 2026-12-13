import { useForm } from '@tanstack/react-form'
import { useSelector } from '@tanstack/react-store'
import { Eraser, Shuffle, X } from 'lucide-react'
import { useState } from 'react'
import { KEY_ROWS, TYPEX_ROWS } from '@/features/rotor-machines/scene3d/layout'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ALPHABET,
  MODELS,
  REFLECTORS,
  ROTORS,
  rotorShort,
} from '@/features/rotor-machines/engine/data'
import type { ModelId, ReflectorId } from '@/features/rotor-machines/engine/data'
import {
  MAX_PLUGS,
  defaultConfig,
  reflectorPairsOf,
  reflectorWiringFromPairs,
} from '@/features/rotor-machines/engine/machine'
import type { EnigmaConfig } from '@/features/rotor-machines/engine/machine'
import { configStore, patchUi, uiStore, useResult } from '@/features/rotor-machines/store'
import { cn } from '@/lib/utils'

const SLOT_LABELS: Record<number, string[]> = {
  3: ['Izq.', 'Cen.', 'Der.'],
  4: ['Grie.', 'Izq.', 'Cen.', 'Der.'],
  5: ['Rot.', 'Rot.', 'Rot.', 'Est.', 'Est.'],
}

/** Rotores que se pueden montar en una posición concreta de la máquina. */
function slotOptions(model: ModelId, slot: number): string[] {
  const def = MODELS[model]
  if (slot >= def.rotorCount - def.fixedCount) return def.stators
  if (def.greek.length > 0 && slot === 0) return def.greek
  return def.movable
}

const shuffled = <T,>(items: T[]) => items.toSorted(() => Math.random() - 0.5)

type PlugRow = [string, string]

const clone = (v: EnigmaConfig): EnigmaConfig => ({
  ...v,
  rotors: [...v.rotors],
  positions: [...v.positions],
  rings: [...v.rings],
  plugboard: v.plugboard.filter(([a, b]) => a && b).map(([a, b]) => [a, b]),
  reflectorPairs: v.reflectorPairs?.map(([a, b]) => [a, b]),
})

const pairColor = (idx: number) => `hsl(${(idx * 47 + 190) % 360} 55% 42%)`

function LetterSelect({
  value,
  onChange,
  label,
  disabled,
}: {
  value: number
  onChange: (v: number) => void
  label: string
  disabled?: boolean
}) {
  return (
    <Select
      value={ALPHABET[value]}
      disabled={disabled}
      onValueChange={(v) => v && onChange(ALPHABET.indexOf(v))}
    >
      <SelectTrigger size="sm" className="w-full px-2 font-mono" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {[...ALPHABET].map((ch, i) => (
          <SelectItem key={ch + i} value={ch}>
            {ch}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/**
 * Selector visual del plugboard. En Enigma, pulsar dos letras las une con un cable que las
 * intercambia. En Typex el cable es de un solo sentido: primero la letra de origen (teclado)
 * y después el contacto de destino.
 */
function PlugboardPicker({
  pairs,
  onChange,
  directed,
}: {
  pairs: PlugRow[]
  onChange: (pairs: PlugRow[]) => void
  directed: boolean
}) {
  const [pending, setPending] = useState<string | null>(null)
  // origen -> cable; en modo de pares, ambos extremos apuntan al mismo cable
  const source = new Map<string, { to: string; idx: number }>()
  const target = new Map<string, { from: string; idx: number }>()
  pairs.forEach(([a, b], idx) => {
    source.set(a, { to: b, idx })
    if (directed) target.set(b, { from: a, idx })
    else source.set(b, { to: a, idx })
  })
  const full = pairs.length >= MAX_PLUGS
  const rows = directed ? TYPEX_ROWS : KEY_ROWS

  const press = (ch: string) => {
    const linked = source.get(ch)
    if (pending === null) {
      if (linked) {
        onChange(pairs.filter((_, i) => i !== linked.idx))
      } else if (!full) {
        setPending(ch)
      }
    } else if (pending === ch) {
      setPending(null)
    } else if (!directed && linked) {
      onChange(pairs.filter((_, i) => i !== linked.idx))
      setPending(null)
    } else if (!(directed && target.has(ch))) {
      onChange([...pairs, [pending, ch]])
      setPending(null)
    }
  }

  const hue = (ch: string) => {
    const s = source.get(ch)
    if (s) return s.idx
    return target.get(ch)?.idx
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">
          Plugboard{' '}
          <span className="font-mono text-xs font-normal text-muted-foreground">
            {pairs.length}/{MAX_PLUGS}
          </span>
        </h3>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          disabled={pairs.length === 0}
          onClick={() => {
            onChange([])
            setPending(null)
          }}
        >
          <Eraser /> Limpiar
        </Button>
      </div>
      <div
        className="flex flex-col items-center gap-0.5"
        role="group"
        aria-label="Selector de cables"
      >
        {rows.map((row) => (
          <div key={row} className="flex gap-0.5">
            {[...row].map((ch) => {
              const idx = hue(ch)
              const isSource = source.has(ch)
              const blocked =
                pending === null
                  ? !isSource && full
                  : directed && target.has(ch) && pending !== ch
              return (
                <button
                  key={ch}
                  type="button"
                  aria-pressed={idx !== undefined || pending === ch}
                  aria-label={
                    isSource
                      ? `${ch} conectada con ${source.get(ch)!.to}`
                      : directed && target.has(ch)
                        ? `${ch} recibe de ${target.get(ch)!.from}`
                        : `Conectar ${ch}`
                  }
                  title={
                    isSource
                      ? `${ch} ${directed ? '→' : '↔'} ${source.get(ch)!.to} (clic para quitar)`
                      : directed && target.has(ch)
                        ? `${target.get(ch)!.from} → ${ch}`
                        : ch
                  }
                  disabled={blocked}
                  onClick={() => press(ch)}
                  style={
                    idx !== undefined
                      ? isSource
                        ? { background: pairColor(idx) }
                        : { borderColor: pairColor(idx), color: pairColor(idx) }
                      : undefined
                  }
                  className={cn(
                    'size-7 rounded-md border bg-background/70 font-mono text-xs transition-colors hover:bg-accent disabled:opacity-35',
                    isSource && 'border-transparent text-white hover:opacity-80',
                    !isSource && idx !== undefined && 'border-2 font-semibold',
                    pending === ch && 'border-primary bg-primary text-primary-foreground',
                  )}
                >
                  {ch}
                </button>
              )
            })}
          </div>
        ))}
      </div>
      <p className="min-h-8 text-[11px] leading-snug text-muted-foreground">
        {pending
          ? directed
            ? `Elige a qué contacto va ${pending}.`
            : `Elige la letra que se unirá con ${pending}.`
          : full
            ? 'Máximo de cables alcanzado. Pulsa una letra conectada para quitarla.'
            : directed
              ? 'Pulsa la letra de origen y luego la de destino. El cable va en un solo sentido; pulsa un origen para quitarlo.'
              : 'Pulsa dos letras para unirlas con un cable; una conectada, para quitarla.'}
      </p>
      <ul className="flex min-h-[4.5rem] flex-wrap content-start gap-1">
        {pairs.map(([a, b], idx) => (
          <li key={a + b}>
            <button
              type="button"
              aria-label={`Quitar cable ${a}-${b}`}
              onClick={() => onChange(pairs.filter((_, i) => i !== idx))}
              style={{ background: pairColor(idx) }}
              className="flex items-center gap-0.5 rounded-full py-0.5 pl-2 pr-1 font-mono text-[11px] text-white hover:opacity-80"
            >
              {a}
              {directed ? '→' : '↔'}
              {b} <X className="size-3" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

const REFLECTOR_ROWS = ['ABCDEFGHI', 'JKLMNOPQ', 'RSTUVWXYZ']

/** Une `a` con `b`; sus antiguas parejas se unen entre sí para que siga habiendo 13 cordones. */
function repatch(pairs: PlugRow[], a: string, b: string): PlugRow[] {
  const wiring = reflectorWiringFromPairs(pairs) ?? REFLECTORS.B.wiring
  const m = [...wiring]
  const ia = ALPHABET.indexOf(a)
  const ib = ALPHABET.indexOf(b)
  const pa = m[ia]
  const pb = m[ib]
  if (pa === b) return pairs
  m[ia] = b
  m[ib] = a
  m[ALPHABET.indexOf(pa)] = pb
  m[ALPHABET.indexOf(pb)] = pa
  return reflectorPairsOf(m.join('')) as PlugRow[]
}

/**
 * Editor del reflector reconfigurable del Typex. Cada letra muestra con quién está unida;
 * pulsa dos letras para unirlas con un cordón.
 */
function ReflectorEditor({
  pairs,
  onChange,
}: {
  pairs: PlugRow[]
  onChange: (pairs: PlugRow[]) => void
}) {
  const [pending, setPending] = useState<string | null>(null)
  const wiring = reflectorWiringFromPairs(pairs) ?? REFLECTORS.B.wiring
  const partner = (ch: string) => wiring[ALPHABET.indexOf(ch)]
  const hue = (ch: string) => pairs.findIndex(([a, b]) => a === ch || b === ch)
  const changed = wiring !== REFLECTORS.B.wiring

  const press = (ch: string) => {
    if (pending === null) setPending(ch)
    else if (pending === ch) setPending(null)
    else {
      onChange(repatch(pairs, pending, ch))
      setPending(null)
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">
          Reflector{' '}
          <span className="text-xs font-normal text-muted-foreground">
            {changed ? 'personalizado' : 'B'}
          </span>
        </h3>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          disabled={!changed}
          onClick={() => {
            onChange(reflectorPairsOf(REFLECTORS.B.wiring) as PlugRow[])
            setPending(null)
          }}
        >
          <Eraser /> Restablecer B
        </Button>
      </div>
      <div
        className="flex flex-col items-center gap-0.5"
        role="group"
        aria-label="Cordones del reflector"
      >
        {REFLECTOR_ROWS.map((row) => (
          <div key={row} className="flex gap-0.5">
            {[...row].map((ch) => (
              <button
                key={ch}
                type="button"
                aria-label={`${ch} unida con ${partner(ch)}`}
                aria-pressed={pending === ch}
                title={`${ch} ↔ ${partner(ch)}`}
                onClick={() => press(ch)}
                style={{ background: pending === ch ? undefined : pairColor(hue(ch)) }}
                className={cn(
                  'flex size-7 flex-col items-center justify-center rounded-md border border-transparent font-mono leading-none text-white transition-opacity hover:opacity-80',
                  pending === ch && 'border-primary bg-primary text-primary-foreground',
                )}
              >
                <span className="text-xs">{ch}</span>
                <span className="text-[9px] opacity-80">{partner(ch)}</span>
              </button>
            ))}
          </div>
        ))}
      </div>
      <p className="min-h-8 text-[11px] leading-snug text-muted-foreground">
        {pending
          ? `Elige la letra que se unirá con ${pending}.`
          : 'Pulsa dos letras para unirlas con un cordón. Las parejas anteriores de ambas se unen entre sí.'}
      </p>
    </div>
  )
}

export function ConfigPanel() {
  const { traces } = useResult()
  const cursor = useSelector(uiStore, (s) => s.cursor)
  const form = useForm({
    defaultValues: clone(configStore.state),
    listeners: {
      onChange: ({ formApi }) => {
        configStore.setState(() => clone(formApi.state.values))
        patchUi({ cursor: uiStore.state.cursor, phase: null, playing: false })
      },
    },
  })

  const changeModel = (model: ModelId) => {
    const next = defaultConfig(model)
    form.setFieldValue('model', next.model)
    form.setFieldValue('rotors', next.rotors)
    form.setFieldValue('positions', next.positions)
    form.setFieldValue('rings', next.rings)
    form.setFieldValue('reflector', next.reflector)
    form.setFieldValue('reflectorPairs', next.reflectorPairs)
  }

  const randomize = () => {
    const model = form.state.values.model
    const def = MODELS[model]
    const used = new Set<string>()
    const rotors = Array.from({ length: def.rotorCount }, (_, slot) => {
      const pick = shuffled(slotOptions(model, slot)).find((id) => !used.has(id))!
      used.add(pick)
      return pick
    })
    form.setFieldValue('rotors', rotors)
    form.setFieldValue(
      'positions',
      rotors.map((id) =>
        ROTORS[id as keyof typeof ROTORS].fixed ? 0 : Math.floor(Math.random() * 26),
      ),
    )
    if (def.plugboardMode === 'directed') {
      const from = shuffled([...ALPHABET])
      const to = shuffled([...ALPHABET])
      form.setFieldValue(
        'plugboard',
        Array.from({ length: MAX_PLUGS }, (_, i) => [from[i], to[i]] as PlugRow).filter(
          ([a, b]) => a !== b,
        ),
      )
    } else {
      const letters = shuffled([...ALPHABET])
      form.setFieldValue(
        'plugboard',
        Array.from(
          { length: MAX_PLUGS },
          (_, i) => [letters[i * 2], letters[i * 2 + 1]] as PlugRow,
        ),
      )
    }
  }

  const live = traces[Math.min(cursor, traces.length - 1)]?.positions

  return (
    <section
      id="config"
      className="flex min-h-0 flex-col gap-3.5 overflow-y-auto border-r bg-card p-3.5 [scrollbar-gutter:stable]"
    >
      <h2 className="font-display text-lg font-semibold leading-none">Configuración</h2>

      <form.Field name="model">
        {(field) => {
          const family = Object.values(MODELS).filter(
            (m) => m.family === MODELS[field.state.value].family,
          )
          return (
            <div className="flex items-end gap-2">
              <div className="flex-1 space-y-1">
                <Label className="text-xs">Modelo</Label>
                <Select
                  value={field.state.value}
                  items={family.map((m) => ({ value: m.id, label: m.label }))}
                  onValueChange={(v) => v && changeModel(v as ModelId)}
                >
                  <SelectTrigger className="w-full" size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {family.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Aleatorizar rotores y plugboard"
                title="Aleatorizar"
                onClick={randomize}
              >
                <Shuffle />
              </Button>
            </div>
          )
        }}
      </form.Field>

      <form.Subscribe selector={(s) => s.values}>
        {(values) => {
          const count = values.rotors.length
          const model = values.model
          const duplicated = new Set(values.rotors).size !== count
          const set = (
            key: 'rotors' | 'positions' | 'rings',
            i: number,
            v: string | number,
          ) => {
            const next = [...values[key]] as (string | number)[]
            next[i] = v
            form.setFieldValue(key, next as never)
          }
          return (
            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold">
                {MODELS[model].fixedCount > 0 ? 'Rotores y estatores' : 'Rotores'}
              </h3>
              <div className="grid grid-cols-[2.6rem_1fr_1fr_1fr_1.6rem] items-center gap-x-1.5 gap-y-1">
                <span />
                <span className="text-[10px] text-muted-foreground">Rotor</span>
                <span className="text-[10px] text-muted-foreground">Posición</span>
                <span className="text-[10px] text-muted-foreground">Anillo</span>
                <span
                  className="text-[10px] text-muted-foreground"
                  title="Posición actual"
                >
                  Ver
                </span>
                {values.rotors.map((id, i) => {
                  const options = slotOptions(model, i)
                  const fixed = ROTORS[id as keyof typeof ROTORS].fixed ?? false
                  return (
                    <div key={i} className="contents">
                      <span className="text-[11px] text-muted-foreground">
                        {SLOT_LABELS[count][i]}
                      </span>
                      <Select
                        value={id}
                        items={options.map((o) => ({ value: o, label: rotorShort(o) }))}
                        onValueChange={(v) => v && set('rotors', i, v)}
                      >
                        <SelectTrigger
                          size="sm"
                          className="w-full px-2"
                          aria-label={`Rotor ${i + 1}`}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {options.map((o) => (
                            <SelectItem key={o} value={o}>
                              {rotorShort(o)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <LetterSelect
                        value={values.positions[i]}
                        label={`Posición inicial ${i + 1}`}
                        disabled={fixed}
                        onChange={(v) => set('positions', i, v)}
                      />
                      <LetterSelect
                        value={values.rings[i]}
                        label={`Anillo ${i + 1}`}
                        disabled={fixed}
                        onChange={(v) => set('rings', i, v)}
                      />
                      <span
                        className="grid h-7 place-items-center rounded border bg-background/70 font-mono text-xs font-semibold"
                        title="Posición actual"
                      >
                        {ALPHABET[(live ?? values.positions)[i]]}
                      </span>
                    </div>
                  )
                })}
              </div>
              <p className="h-4 text-xs text-destructive">
                {duplicated ? 'Un rotor no puede repetirse.' : ''}
              </p>
            </div>
          )
        }}
      </form.Subscribe>

      <form.Field name="reflector">
        {(field) => (
          <form.Subscribe selector={(s) => s.values.model}>
            {(model) =>
              MODELS[model].family === 'typex' ? null : (
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold">Reflector</h3>
                  <Select
                    value={field.state.value}
                    onValueChange={(v) => v && field.handleChange(v as ReflectorId)}
                  >
                    <SelectTrigger className="w-28" size="sm" aria-label="Reflector">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MODELS[model].reflectors.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )
            }
          </form.Subscribe>
        )}
      </form.Field>

      <form.Subscribe selector={(s) => MODELS[s.values.model].family === 'typex'}>
        {(isTypex) =>
          isTypex && (
            <form.Field name="reflectorPairs">
              {(field) => (
                <ReflectorEditor
                  pairs={(field.state.value ?? []) as PlugRow[]}
                  onChange={(p) => field.handleChange(p)}
                />
              )}
            </form.Field>
          )
        }
      </form.Subscribe>

      <form.Subscribe selector={(s) => MODELS[s.values.model].plugboardMode}>
        {(mode) => (
          <form.Field name="plugboard">
            {(field) => (
              <PlugboardPicker
                key={mode}
                pairs={field.state.value as PlugRow[]}
                onChange={(p) => field.handleChange(p)}
                directed={mode === 'directed'}
              />
            )}
          </form.Field>
        )}
      </form.Subscribe>
    </section>
  )
}
