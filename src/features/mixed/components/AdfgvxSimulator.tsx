import { useState } from 'react'
import { GridTable } from '@/components/workbench/GridTable'
import { KeySquare } from '@/components/workbench/KeySquare'
import { useStepper } from '@/components/workbench/useStepper'
import { Panel, TextField } from '@/components/workbench/Workbench'
import { LABELS, adfgvx } from '@/features/mixed/engine/adfgvx'
import { CipherLayout } from './CipherLayout'
import { History } from './History'
import { useCipherForm } from './useCipherForm'

export function AdfgvxSimulator() {
  const form = useCipherForm('Ataque a las 1200')
  const [squareKey, setSquareKey] = useState('NEBEL')
  const [columnKey, setColumnKey] = useState('CLAVE')
  const { square, output, fractions, table } = adfgvx(
    form.message,
    squareKey,
    columnKey,
    form.direction,
  )
  const stepper = useStepper(fractions.length)
  const step = fractions[stepper.current]
  // Las dos mitades de la letra activa dentro de la tabla de columnas.
  const first = stepper.current * 2
  const done = new Set(Array.from({ length: first }, (_, i) => i))
  if (step) done.add(first + 1)

  return (
    <CipherLayout
      form={form}
      output={output}
      items={fractions.map((f) => f.letter)}
      stepper={stepper}
      history={<History story="adfgvx" />}
      controls={
        <>
          <TextField
            label="Clave del cuadrado"
            value={squareKey}
            onChange={setSquareKey}
          />
          <TextField
            label="Clave de columnas"
            value={columnKey}
            onChange={setColumnKey}
          />
        </>
      }
      notes="Se cifran las letras A–Z (sin Ñ) y las cifras; los espacios se quitan."
    >
      {step && table && (
        <>
          <Panel title={`Letra ${stepper.current + 1} de ${fractions.length}`}>
            <p className="font-display text-4xl font-semibold">
              {form.encrypting ? step.letter : step.pair}{' '}
              <span className="text-brass">→</span>{' '}
              {form.encrypting ? step.pair : step.letter}
            </p>
            <p className="text-sm">
              <b>{step.letter}</b> está en la fila <b>{step.pair[0]}</b> y la columna{' '}
              <b>{step.pair[1]}</b>.
            </p>
          </Panel>
          <Panel title="1. Sustitución: cuadrado de clave">
            <KeySquare square={square} input={step.letter} labels={LABELS} />
          </Panel>
          <Panel title="2. Transposición: las parejas se leen por columnas">
            <GridTable stage={table} current={first} done={done} hidePending={false} />
          </Panel>
        </>
      )}
    </CipherLayout>
  )
}
