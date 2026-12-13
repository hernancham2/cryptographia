import { useState } from 'react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { avalanche, bitsToHex } from '@/features/des/engine/des'
import type { Bits, Mode } from '@/features/des/engine/des'
import { BitStrip } from './BitStrip'

export function AvalanchePanel({
  block,
  keys,
  mode,
}: {
  block: Bits
  keys: Uint8Array[]
  mode: Mode
}) {
  const [target, setTarget] = useState<'block' | 'key'>('block')
  const [bit, setBit] = useState(1)
  const { distances, original, changed, difference } = avalanche(
    block,
    keys,
    target,
    bit,
    mode,
  )
  const total = distances[distances.length - 1]
  const maxBit = target === 'key' ? keys.length * 64 : 64
  const label = (round: number) => {
    if (round === 0) return 'IP'
    if (keys.length === 1) return `R${round}`
    return `${Math.ceil(round / 16)}·R${((round - 1) % 16) + 1}`
  }
  const parity = target === 'key' && bit % 8 === 0

  return (
    <>
      <section className="space-y-3 rounded-lg border bg-card p-4">
        <h3 className="font-display text-base font-semibold">Cambiar un solo bit</h3>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Se procesa el bloque dos veces, la segunda con un bit invertido. En un buen
          cifrado cambia alrededor de la mitad de la salida: unos 32 de 64 bits.
        </p>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Tabs
            value={target}
            onValueChange={(v) => {
              setTarget(v as 'block' | 'key')
              setBit(1)
            }}
          >
            <TabsList aria-label="Qué se modifica">
              <TabsTrigger value="block">En el bloque</TabsTrigger>
              <TabsTrigger value="key">En la clave</TabsTrigger>
            </TabsList>
          </Tabs>
          <label className="flex items-center gap-2">
            Bit (1–{maxBit})
            <input
              type="number"
              min={1}
              max={maxBit}
              value={bit}
              onChange={(e) => {
                const value = Math.trunc(Number(e.target.value))
                if (value >= 1 && value <= maxBit) setBit(value)
              }}
              className="h-8 w-20 rounded-lg border bg-background px-2 font-mono"
            />
          </label>
        </div>
        {parity && (
          <p className="text-sm font-medium">
            El bit {bit} de la clave es de paridad: PC-1 lo descarta, así que no cambia
            nada.
          </p>
        )}
        <BitStrip
          label="Salida original"
          hint={bitsToHex(original)}
          bits={original}
          group={8}
        />
        <BitStrip
          label="Salida modificada"
          hint={bitsToHex(changed)}
          bits={changed}
          group={8}
          marks={difference}
        />
        <p className="text-sm">
          Cambian <strong>{total} de 64 bits</strong> ({Math.round((total / 64) * 100)}{' '}
          %).
        </p>
      </section>

      <section className="space-y-2 rounded-lg border bg-card p-4">
        <h3 className="font-display text-base font-semibold">
          Bits distintos en L ‖ R, ronda a ronda
        </h3>
        <ol className="space-y-1">
          {distances.map((distance, round) => (
            <li key={round} className="flex items-center gap-2 font-mono text-xs">
              <span className="w-10">{label(round)}</span>
              <span className="h-3 flex-1 rounded-sm bg-muted">
                <span
                  className="block h-full rounded-sm bg-primary"
                  style={{ width: `${(distance / 64) * 100}%` }}
                />
              </span>
              <span className="w-6 text-right">{distance}</span>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
