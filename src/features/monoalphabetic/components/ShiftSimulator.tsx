/** Atbash, César y Afín comparten interfaz; solo cambian la clave y la fórmula. */
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ALPHABET_26, ALPHABET_27 } from '@/lib/alphabet'
import type { Direction } from '@/lib/alphabet'
import { explain, transform } from '@/features/monoalphabetic/engine/substitution'
import { validMultipliers } from '@/lib/modular'
import type { Key } from '@/features/monoalphabetic/engine/substitution'
import { Frequencies } from '@/components/workbench/Frequencies'
import { History } from './History'
import { AlphabetTable, BruteForce } from './ShiftViews'
import { useStepper } from '@/components/workbench/useStepper'
import {
  Choice,
  DirectionChoice,
  Empty,
  MessageField,
  Panel,
  Result,
  Slider,
  Toolbar,
  Workbench,
} from '@/components/workbench/Workbench'

type View = 'steps' | 'frequencies' | 'brute' | 'history'

export function ShiftSimulator({ method }: { method: Key['method'] }) {
  const [direction, setDirection] = useState<Direction>('encrypt')
  const [message, setMessage] = useState('Atacaremos al amanecer')
  const [size, setSize] = useState<'26' | '27'>('26')
  const [shift, setShift] = useState(3)
  const [multiplier, setMultiplier] = useState(5)
  const [offset, setOffset] = useState(8)
  const [view, setView] = useState<View>('steps')

  const alphabet = size === '26' ? ALPHABET_26 : ALPHABET_27
  const m = alphabet.length
  const multipliers = validMultipliers(m)
  // Al cambiar de alfabeto, un `a` puede dejar de tener inverso.
  const a = multipliers.includes(multiplier) ? multiplier : 1
  const key: Key =
    method === 'atbash'
      ? { method }
      : method === 'caesar'
        ? { method, shift: shift % m }
        : { method, a, b: offset % m }

  const { output, steps } = transform(message, key, alphabet, direction)
  const stepper = useStepper(steps.length)
  const step = steps[stepper.current]
  const encrypting = direction === 'encrypt'
  const table = Array.from(
    alphabet,
    (letter) => transform(letter, key, alphabet, direction).output,
  )
  // El texto cifrado es la salida al cifrar y la entrada al descifrar.
  const cipher = encrypting ? output : message

  const views: [View, string][] = [
    ['steps', 'Paso a paso'],
    ['frequencies', 'Frecuencias'],
    ...(method === 'caesar' ? [['brute', 'Fuerza bruta'] as [View, string]] : []),
    ['history', 'Historia'],
  ]

  // La salida pasa a ser la entrada: con la misma clave se recupera el mensaje.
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
          <div className="space-y-1.5">
            <h2 className="text-sm font-semibold">Alfabeto</h2>
            <Choice
              label="Alfabeto"
              value={size}
              options={[
                ['26', 'A–Z (26)'],
                ['27', 'Con Ñ (27)'],
              ]}
              onChange={setSize}
            />
          </div>
          {method === 'caesar' && (
            <Slider
              label="Desplazamiento"
              value={shift % m}
              max={m - 1}
              onChange={setShift}
            />
          )}
          {method === 'affine' && (
            <>
              <fieldset>
                <legend className="mb-1.5 text-sm font-semibold">
                  Multiplicador a: <span className="font-mono">{a}</span>
                </legend>
                <div className="flex flex-wrap gap-1">
                  {multipliers.map((value) => (
                    <Button
                      key={value}
                      size="xs"
                      variant={value === a ? 'default' : 'outline'}
                      aria-pressed={value === a}
                      className="w-8 font-mono"
                      onClick={() => setMultiplier(value)}
                    >
                      {value}
                    </Button>
                  ))}
                </div>
              </fieldset>
              <Slider
                label="Desplazamiento b"
                value={offset % m}
                max={m - 1}
                onChange={setOffset}
              />
            </>
          )}
          <MessageField
            label={encrypting ? 'Mensaje' : 'Texto cifrado'}
            value={message}
            onChange={(value) => {
              setMessage(value)
              stepper.rewind()
            }}
          />
          <Result text={output} />
        </>
      }
      toolbar={
        <Toolbar
          view={view}
          views={views}
          onView={setView}
          letters={steps.map((s) => s.input)}
          stepper={stepper}
        />
      }
    >
      {view === 'history' ? (
        <History story={method} />
      ) : view === 'frequencies' ? (
        <Frequencies text={cipher.toUpperCase()} alphabet={alphabet} />
      ) : view === 'brute' && method === 'caesar' ? (
        <BruteForce
          cipher={cipher}
          alphabet={alphabet}
          shift={shift % m}
          onPick={setShift}
        />
      ) : (
        <>
          {step ? (
            <Panel title={`Letra ${stepper.current + 1} de ${steps.length}`}>
              <p className="font-display text-4xl font-semibold">
                {step.input} <span className="text-brass">→</span> {step.output}
              </p>
              <ol className="list-decimal space-y-1 pl-5 text-sm">
                <li>
                  {step.input} ocupa la posición <b>{step.x}</b> (A = 0).
                </li>
                <li>
                  Se calcula{' '}
                  <b className="font-mono">{explain(key, step.x, m, direction)}</b>.
                </li>
                <li>
                  La posición <b>{step.y}</b> es la letra <b>{step.output}</b>.
                </li>
              </ol>
            </Panel>
          ) : (
            <Empty />
          )}
          <Panel title="Alfabeto de sustitución: letra, posición y resultado">
            <AlphabetTable from={alphabet} to={table} active={step?.input} />
          </Panel>
        </>
      )}
    </Workbench>
  )
}
