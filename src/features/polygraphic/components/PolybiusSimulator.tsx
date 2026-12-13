import { useState } from 'react'
import { useStepper } from '@/components/workbench/useStepper'
import {
  Choice,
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
import { decode, encode } from '@/features/polygraphic/engine/polybius'
import { buildSquare } from '@/lib/keysquare'
import type { Direction } from '@/lib/alphabet'
import { History } from './History'
import { KeySquare } from '@/components/workbench/KeySquare'

type View = 'steps' | 'history'

export function PolybiusSimulator() {
  const [direction, setDirection] = useState<Direction>('encrypt')
  const [message, setMessage] = useState('Atacar al alba')
  const [keyword, setKeyword] = useState('')
  const [size, setSize] = useState<'5' | '6'>('5')
  const [view, setView] = useState<View>('steps')
  const encrypting = direction === 'encrypt'
  const side = size === '5' ? 5 : 6
  const square = buildSquare(keyword, side)

  const result = encrypting
    ? { ...encode(message, square, side), invalid: 0 }
    : decode(message, square, side)
  const { steps, output, invalid } = result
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
          <Choice
            label="Tamaño del cuadrado"
            value={size}
            options={[
              ['5', '5×5 (I=J)'],
              ['6', '6×6 con cifras'],
            ]}
            onChange={(next) => {
              setSize(next)
              stepper.rewind()
            }}
          />
          <TextField
            label="Palabra clave (opcional)"
            value={keyword}
            onChange={edit(setKeyword)}
          />
          <MessageField
            label={encrypting ? 'Mensaje' : 'Coordenadas (/ separa palabras)'}
            value={message}
            onChange={edit(setMessage)}
          />
          <Result text={output} />
          {invalid > 0 && <Warning>Hay {invalid} coordenada(s) que no valen.</Warning>}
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
          letters={steps.map((s) => s.letter)}
          stepper={stepper}
        />
      }
    >
      {view === 'history' ? (
        <History story="polybius" />
      ) : (
        <>
          {step ? (
            <Panel title={`Letra ${stepper.current + 1} de ${steps.length}`}>
              <p className="font-display text-4xl font-semibold">
                {encrypting ? step.letter : `${step.row}${step.column}`}{' '}
                <span className="text-brass">→</span>{' '}
                {encrypting ? `${step.row}${step.column}` : step.letter}
              </p>
              <p className="text-sm">
                <b>{step.letter}</b> está en la fila <b>{step.row}</b> y la columna{' '}
                <b>{step.column}</b>.
              </p>
            </Panel>
          ) : (
            <Empty />
          )}
          <Panel title="Cuadrado de Polibio">
            <KeySquare square={square} input={step?.letter} />
          </Panel>
        </>
      )}
    </Workbench>
  )
}
