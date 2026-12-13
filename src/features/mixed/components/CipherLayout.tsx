/** Estructura común de los cifrados mixtos: clave, mensaje, resultado y vistas. */
import { useState } from 'react'
import type { Stepper } from '@/components/workbench/useStepper'
import {
  DirectionChoice,
  Empty,
  MessageField,
  Result,
  Toolbar,
  Workbench,
} from '@/components/workbench/Workbench'
import type { useCipherForm } from './useCipherForm'

export function CipherLayout({
  form,
  output,
  controls,
  notes,
  items,
  stepper,
  history,
  children,
}: {
  form: ReturnType<typeof useCipherForm>
  output: string
  /** Campos de la clave. */
  controls: React.ReactNode
  notes?: React.ReactNode
  /** Rótulos de los pasos. */
  items: string[]
  stepper: Stepper
  history: React.ReactNode
  /** Vista «Paso a paso». */
  children: React.ReactNode
}) {
  const [view, setView] = useState<'steps' | 'history'>('steps')
  return (
    <Workbench
      sidebar={
        <>
          <DirectionChoice
            value={form.direction}
            onChange={(next) => {
              form.change(next, output)
              stepper.rewind()
            }}
          />
          {controls}
          <MessageField
            label={form.encrypting ? 'Mensaje' : 'Texto cifrado'}
            value={form.message}
            onChange={(value) => {
              form.setMessage(value)
              stepper.rewind()
            }}
          />
          <Result text={output} />
          {notes && (
            <p className="border-t pt-3 text-xs leading-relaxed text-muted-foreground">
              {notes}
            </p>
          )}
        </>
      }
      toolbar={
        <Toolbar
          view={view}
          views={[
            ['steps', 'Paso a paso'],
            ['history', 'Historia'],
          ]}
          onView={setView}
          letters={items}
          stepper={stepper}
        />
      }
    >
      {view === 'history' ? history : items.length ? children : <Empty />}
    </Workbench>
  )
}
