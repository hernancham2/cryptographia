import { useState } from 'react'
import { Frequencies } from '@/components/workbench/Frequencies'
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
import { vigenere } from '@/features/polyalphabetic/engine/vigenere'
import { ALPHABET_26, ALPHABET_27, onlyLetters } from '@/lib/alphabet'
import type { Direction } from '@/lib/alphabet'
import { cn } from '@/lib/utils'
import { History } from './History'

type View = 'steps' | 'table' | 'frequencies' | 'history'

/** Tabla recta: la fila k es el alfabeto desplazado k puestos. */
function TabulaRecta({
  alphabet,
  row,
  column,
}: {
  alphabet: string
  row?: number
  column?: number
}) {
  return (
    <div className="overflow-auto">
      <table className="border-collapse text-center font-mono text-[11px]">
        <tbody>
          <tr>
            <th />
            {Array.from(alphabet, (c, i) => (
              <th key={c} className={cn('w-5', i === column && 'bg-accent')}>
                {c}
              </th>
            ))}
          </tr>
          {Array.from(alphabet, (keyLetter, k) => (
            <tr key={keyLetter} className={cn(k === row && 'bg-accent')}>
              <th className="pr-2">{keyLetter}</th>
              {Array.from(alphabet, (_, x) => (
                <td
                  key={x}
                  className={cn(
                    x === column && 'bg-accent',
                    x === column &&
                      k === row &&
                      'bg-primary font-bold text-primary-foreground',
                  )}
                >
                  {alphabet[(x + k) % alphabet.length]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function VigenereSimulator() {
  const [direction, setDirection] = useState<Direction>('encrypt')
  const [message, setMessage] = useState('Atacaremos al amanecer')
  const [keyword, setKeyword] = useState('LIMON')
  const [size, setSize] = useState<'26' | '27'>('26')
  const [view, setView] = useState<View>('steps')
  const alphabet = size === '26' ? ALPHABET_26 : ALPHABET_27
  const m = alphabet.length
  const encrypting = direction === 'encrypt'

  const { output, steps } = vigenere(message, keyword, alphabet, direction)
  const stepper = useStepper(steps.length)
  const step = steps[stepper.current]
  const hasKey = onlyLetters(keyword, alphabet).length > 0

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
            label="Alfabeto"
            value={size}
            options={[
              ['26', 'A–Z (26)'],
              ['27', 'Con Ñ (27)'],
            ]}
            onChange={setSize}
          />
          <TextField label="Palabra clave" value={keyword} onChange={edit(setKeyword)} />
          {!hasKey && <Warning>Escribe una clave con al menos una letra.</Warning>}
          <MessageField
            label={encrypting ? 'Mensaje' : 'Texto cifrado'}
            value={message}
            onChange={edit(setMessage)}
          />
          <Result text={output} />
        </>
      }
      toolbar={
        <Toolbar
          view={view}
          views={[
            ['steps', 'Paso a paso'],
            ['table', 'Tabla recta'],
            ['frequencies', 'Frecuencias'],
            ['history', 'Historia'],
          ]}
          onView={setView}
          letters={steps.map((s) => s.input)}
          stepper={stepper}
        />
      }
    >
      {view === 'history' ? (
        <History story="vigenere" />
      ) : view === 'frequencies' ? (
        <Frequencies
          text={(encrypting ? output : message).toUpperCase()}
          alphabet={alphabet}
        />
      ) : view === 'table' ? (
        <Panel title="Tabla recta: fila de la clave, columna del mensaje">
          <TabulaRecta
            alphabet={alphabet}
            row={step?.k}
            column={step && (encrypting ? step.x : step.y)}
          />
        </Panel>
      ) : !step ? (
        <Empty />
      ) : (
        <>
          <Panel title={`Letra ${stepper.current + 1} de ${steps.length}`}>
            <p className="font-display text-4xl font-semibold">
              {step.input} <span className="text-brass">→</span> {step.output}
            </p>
            <ol className="list-decimal space-y-1 pl-5 text-sm">
              <li>
                Toca la letra <b>{step.keyLetter}</b> de la clave, que vale{' '}
                <b>{step.k}</b>.
              </li>
              <li>
                {step.input} ocupa la posición <b>{step.x}</b>.
              </li>
              <li>
                <b className="font-mono">
                  ({step.x} {encrypting ? '+' : '−'} {step.k}) mod {m} = {step.y}
                </b>
                , que es la <b>{step.output}</b>.
              </li>
            </ol>
          </Panel>
          <Panel title="La clave se repite bajo el mensaje">
            <div className="flex flex-wrap gap-1">
              {steps.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Columna ${i + 1}`}
                  onClick={() => stepper.select(i)}
                  className={cn(
                    'flex w-7 flex-col rounded-md border bg-background font-mono text-sm',
                    i === stepper.current && 'border-primary bg-accent',
                  )}
                >
                  <span>{s.input}</span>
                  <span className="text-brass">{s.keyLetter}</span>
                  <span className="font-semibold">{s.output}</span>
                </button>
              ))}
            </div>
          </Panel>
        </>
      )}
    </Workbench>
  )
}
