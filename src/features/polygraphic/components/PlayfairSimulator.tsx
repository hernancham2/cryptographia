import { useState } from 'react'
import { useStepper } from '@/components/workbench/useStepper'
import {
  DirectionChoice,
  Empty,
  MessageField,
  Panel,
  Result,
  TextField,
  Toolbar,
  Warning,
  Workbench,
} from '@/components/workbench/Workbench'
import { pairs, playfair } from '@/features/polygraphic/engine/playfair'
import type { Rule } from '@/features/polygraphic/engine/playfair'
import { buildSquare } from '@/lib/keysquare'
import type { Direction } from '@/lib/alphabet'
import { History } from './History'
import { KeySquare } from '@/components/workbench/KeySquare'

type View = 'steps' | 'history'

function explain(rule: Rule, encrypting: boolean) {
  if (rule === 'row') {
    return `Misma fila: cada letra se cambia por la de su ${encrypting ? 'derecha' : 'izquierda'} (dando la vuelta).`
  }
  if (rule === 'column') {
    return `Misma columna: cada letra se cambia por la de ${encrypting ? 'abajo' : 'arriba'} (dando la vuelta).`
  }
  return 'Rectángulo: cada letra se queda en su fila y toma la columna de la otra.'
}

export function PlayfairSimulator() {
  const [direction, setDirection] = useState<Direction>('encrypt')
  const [message, setMessage] = useState('Oculta el tesoro en el arbol')
  const [keyword, setKeyword] = useState('MONARQUIA')
  const [view, setView] = useState<View>('steps')
  const encrypting = direction === 'encrypt'
  const square = buildSquare(keyword)

  const { output, steps, invalid } = playfair(message, square, direction)
  const stepper = useStepper(steps.length)
  const step = steps[stepper.current]

  const edit = (set: (value: string) => void) => (value: string) => {
    set(value)
    stepper.rewind()
  }

  const changeDirection = (next: Direction) => {
    if (next === direction) return
    setMessage(output)
    setDirection(next)
    stepper.rewind()
  }

  return (
    <Workbench
      sidebar={
        <>
          <DirectionChoice value={direction} onChange={changeDirection} />
          <TextField label="Palabra clave" value={keyword} onChange={edit(setKeyword)} />
          <MessageField
            label={encrypting ? 'Mensaje' : 'Texto cifrado'}
            value={message}
            onChange={edit(setMessage)}
          />
          {encrypting && (
            <p className="font-mono text-xs break-all text-muted-foreground">
              Parejas: {pairs(message).join(' ')}
            </p>
          )}
          <Result text={output} />
          {invalid > 0 && (
            <Warning>
              El criptograma no forma parejas válidas: se ignoran {invalid} signo(s) o
              pareja(s).
            </Warning>
          )}
          <p className="border-t pt-3 text-xs leading-relaxed text-muted-foreground">
            I y J comparten casilla. Una letra doble se separa con X, y si sobra una se
            añade X; al descifrar esos rellenos se ven.
          </p>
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
          letters={steps.map((s) => s.input)}
          stepper={stepper}
        />
      }
    >
      {view === 'history' ? (
        <History story="playfair" />
      ) : (
        <>
          {step ? (
            <Panel title={`Pareja ${stepper.current + 1} de ${steps.length}`}>
              <p className="font-display text-4xl font-semibold">
                {step.input} <span className="text-brass">→</span> {step.output}
              </p>
              <p className="text-sm">{explain(step.rule, encrypting)}</p>
            </Panel>
          ) : (
            <Empty />
          )}
          <Panel title="Cuadrado de clave: entrada en azul, salida en dorado">
            <KeySquare square={square} input={step?.input} output={step?.output} />
          </Panel>
        </>
      )}
    </Workbench>
  )
}
