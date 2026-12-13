import { useState } from 'react'
import { useStepper } from '@/components/workbench/useStepper'
import {
  DirectionChoice,
  Empty,
  MessageField,
  Panel,
  Result,
  Slider,
  TextField,
  Toolbar,
  Warning,
  Workbench,
} from '@/components/workbench/Workbench'
import {
  INNER,
  OUTER,
  alberti,
  keyLetters,
  offsetFor,
  prepare,
} from '@/features/polyalphabetic/engine/alberti'
import type { Direction } from '@/lib/alphabet'
import { AlbertiDisk } from './AlbertiDisk'
import { History } from './History'

type View = 'steps' | 'history'

export function AlbertiSimulator() {
  const [direction, setDirection] = useState<Direction>('encrypt')
  const [message, setMessage] = useState('Atacar al amanecer')
  const [key, setKey] = useState('BMQ')
  const [index, setIndex] = useState('g')
  const [period, setPeriod] = useState(4)
  const [view, setView] = useState<View>('steps')
  const encrypting = direction === 'encrypt'

  const { output, steps } = alberti(message, { key, index, period }, direction)
  const stepper = useStepper(steps.length)
  const step = steps[stepper.current]
  const offset = step?.offset ?? offsetFor(keyLetters(key)[0] ?? 'A', index)
  const changed = encrypting ? prepare(message).changed : []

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
          <label className="block space-y-1.5 text-sm font-semibold">
            Letra índice (anillo interior)
            <select
              value={index}
              onChange={(e) => edit(setIndex)(e.target.value)}
              className="h-9 w-full rounded-md border bg-background px-2 font-mono text-sm font-normal"
            >
              {Array.from(INNER, (c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          {encrypting && (
            <>
              <TextField label="Mayúsculas clave" value={key} onChange={edit(setKey)} />
              {keyLetters(key).length === 0 && (
                <Warning>Usa letras del anillo exterior: {OUTER.slice(0, 20)}.</Warning>
              )}
              <Slider
                label="Girar cada (letras)"
                value={period}
                max={12}
                min={1}
                onChange={(value) => {
                  setPeriod(value)
                  stepper.rewind()
                }}
              />
            </>
          )}
          <MessageField
            label={encrypting ? 'Mensaje' : 'Texto cifrado'}
            value={message}
            onChange={edit(setMessage)}
          />
          {changed.length > 0 && (
            <p className="text-xs text-muted-foreground">
              El disco no tiene {changed.join(', ')}: J e Y pasan a I, U a V, W a VV, K a
              C, y la H se omite.
            </p>
          )}
          <Result text={output} />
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
        <History story="alberti" />
      ) : (
        <>
          {step ? (
            <Panel title={`Letra ${stepper.current + 1} de ${steps.length}`}>
              <p className="font-display text-4xl font-semibold">
                {step.input} <span className="text-brass">→</span> {step.output}
              </p>
              <p className="text-sm">
                La letra índice <b>{index}</b> está bajo la <b>{step.capital}</b>.{' '}
                {encrypting
                  ? `Busca ${step.input} fuera y lee dentro: ${step.output}.`
                  : `Busca ${step.input} dentro y lee fuera: ${step.output}.`}
              </p>
            </Panel>
          ) : (
            <Empty />
          )}
          <Panel title="Disco">
            <AlbertiDisk
              offset={offset}
              index={index}
              active={step && OUTER.indexOf(encrypting ? step.input : step.output)}
            />
          </Panel>
        </>
      )}
    </Workbench>
  )
}
