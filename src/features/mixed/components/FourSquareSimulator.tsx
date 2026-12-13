import { useState } from 'react'
import { KeySquare } from '@/components/workbench/KeySquare'
import { useStepper } from '@/components/workbench/useStepper'
import { Panel, TextField } from '@/components/workbench/Workbench'
import { fourSquare } from '@/features/mixed/engine/foursquare'
import { CipherLayout } from './CipherLayout'
import { History } from './History'
import { useCipherForm } from './useCipherForm'

export function FourSquareSimulator() {
  const form = useCipherForm('Cuatro cuadrados')
  const [first, setFirst] = useState('EJEMPLO')
  const [second, setSecond] = useState('CLAVE')
  const { plain, topRight, bottomLeft, steps, output } = fourSquare(
    form.message,
    { first, second },
    form.direction,
  )
  const stepper = useStepper(steps.length)
  const step = steps[stepper.current]
  const clear = step && (form.encrypting ? step.input : step.output)
  const coded = step && (form.encrypting ? step.output : step.input)

  return (
    <CipherLayout
      form={form}
      output={output}
      items={steps.map((s) => s.input)}
      stepper={stepper}
      history={<History story="foursquare" />}
      controls={
        <>
          <TextField
            label="Clave arriba a la derecha"
            value={first}
            onChange={setFirst}
          />
          <TextField
            label="Clave abajo a la izquierda"
            value={second}
            onChange={setSecond}
          />
        </>
      }
      notes="I y J comparten casilla. Si sobra una letra se completa con X."
    >
      {step && (
        <>
          <Panel title={`Pareja ${stepper.current + 1} de ${steps.length}`}>
            <p className="font-display text-4xl font-semibold">
              {step.input} <span className="text-brass">→</span> {step.output}
            </p>
            <p className="text-sm">
              {form.encrypting
                ? 'Busca la primera letra arriba a la izquierda y la segunda abajo a la derecha. Las otras dos esquinas del rectángulo dan el cifrado.'
                : 'Busca la primera letra arriba a la derecha y la segunda abajo a la izquierda. Las otras dos esquinas del rectángulo dan el mensaje.'}
            </p>
          </Panel>
          <Panel title="Los cuatro cuadrados: mensaje en azul, cifrado en dorado">
            <div className="grid w-fit grid-cols-2 gap-4">
              <KeySquare square={plain} input={clear[0]} />
              <KeySquare square={topRight} output={coded[0]} />
              <KeySquare square={bottomLeft} output={coded[1]} />
              <KeySquare square={plain} input={clear[1]} />
            </div>
          </Panel>
        </>
      )}
    </CipherLayout>
  )
}
