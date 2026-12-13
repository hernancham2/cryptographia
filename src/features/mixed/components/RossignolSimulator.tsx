import { Dices } from 'lucide-react'
import { useState } from 'react'
import { useStepper } from '@/components/workbench/useStepper'
import { Choice, Panel } from '@/components/workbench/Workbench'
import { Button } from '@/components/ui/button'
import { DELETE, NULL, rossignol } from '@/features/mixed/engine/rossignol'
import { cn } from '@/lib/utils'
import { CipherLayout } from './CipherLayout'
import { History } from './History'
import { useCipherForm } from './useCipherForm'

const name = (unit: string) => (unit === NULL ? '∅' : unit)

function explain(unit: string, code: number) {
  if (unit === NULL) return `El ${code} es un número nulo: no significa nada.`
  if (unit === DELETE) return `El ${code} ordena borrar el grupo anterior.`
  if (unit === '?') return `El ${code} no está en la tabla.`
  return `El ${code} representa «${unit}».`
}

export function RossignolSimulator() {
  const form = useCipherForm('El rey espera en la frontera')
  const [seed, setSeed] = useState(1690)
  const [traps, setTraps] = useState<'yes' | 'no'>('yes')
  const { table, groups, output } = rossignol(
    form.message,
    { seed, traps: traps === 'yes' },
    form.direction,
  )
  const stepper = useStepper(groups.length)
  const step = groups[stepper.current]

  return (
    <CipherLayout
      form={form}
      output={output}
      items={groups.map((g) => name(g.unit))}
      stepper={stepper}
      history={<History story="rossignol" />}
      controls={
        <>
          {form.encrypting && (
            <Choice
              label="Trampas"
              value={traps}
              options={[
                ['yes', 'Con trampas'],
                ['no', 'Sin trampas'],
              ]}
              onChange={(next) => {
                setTraps(next)
                stepper.rewind()
              }}
            />
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSeed(crypto.getRandomValues(new Uint32Array(1))[0])
              stepper.rewind()
            }}
          >
            <Dices /> Nueva tabla
          </Button>
        </>
      }
      notes="Tabla de práctica, no la histórica. Al descifrar el resultado sale sin espacios."
    >
      {step && (
        <>
          <Panel title={`Grupo ${stepper.current + 1} de ${groups.length}`}>
            <p className="font-display text-4xl font-semibold">
              {form.encrypting ? name(step.unit) : step.code}{' '}
              <span className="text-brass">→</span>{' '}
              {form.encrypting ? step.code : name(step.unit)}
            </p>
            <p className="text-sm">{explain(step.unit, step.code)}</p>
          </Panel>
          <Panel title="Tabla de cifra (∅ nulo, ⌫ borra el anterior)">
            <div className="flex flex-wrap gap-1.5">
              {table.map((entry) => (
                <div
                  key={entry.unit}
                  className={cn(
                    'rounded-md border bg-background px-2 py-1 font-mono text-xs',
                    entry.unit === step.unit && 'border-primary bg-accent',
                  )}
                >
                  <b>{name(entry.unit)}</b> {entry.codes.join(' · ')}
                </div>
              ))}
            </div>
          </Panel>
        </>
      )}
    </CipherLayout>
  )
}
