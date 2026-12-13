import { Dices } from 'lucide-react'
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
import { Button } from '@/components/ui/button'
import {
  keyFor,
  randomHex,
  randomLetters,
  vernamBits,
  vernamLetters,
} from '@/features/polyalphabetic/engine/vernam'
import type { VernamStep } from '@/features/polyalphabetic/engine/vernam'
import { onlyLetters } from '@/lib/alphabet'
import type { Direction } from '@/lib/alphabet'
import { History } from './History'

type Mode = 'letters' | 'bits'
type View = 'steps' | 'secrecy' | 'history'

const bits = (byte: number) => byte.toString(2).padStart(8, '0')

function Detail({
  step,
  mode,
  encrypting,
}: {
  step: VernamStep
  mode: Mode
  encrypting: boolean
}) {
  if (mode === 'letters') {
    return (
      <p className="text-sm">
        {step.input} = {step.x}, clave {step.key} = {step.k}:{' '}
        <b className="font-mono">
          ({step.x} {encrypting ? '+' : '−'} {step.k}) mod 26 = {step.y}
        </b>
        , que es la <b>{step.output}</b>.
      </p>
    )
  }
  return (
    <>
      <table className="font-mono text-sm">
        <tbody>
          {(
            [
              ['Entrada', step.x],
              ['Clave', step.k],
              ['XOR', step.y],
            ] as const
          ).map(([label, value]) => (
            <tr key={label} className={label === 'XOR' ? 'border-t font-semibold' : ''}>
              <th className="pr-4 text-left font-sans">{label}</th>
              <td className="tracking-[0.3em]">{bits(value)}</td>
              <td className="pl-4 text-muted-foreground">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm">Cada bit vale 1 cuando los dos de arriba son distintos.</p>
    </>
  )
}

/** Cualquier mensaje del mismo largo tiene una clave que produce este criptograma. */
function Secrecy({ cipher }: { cipher: string }) {
  const [guess, setGuess] = useState('RETIRADA')
  const fitted = onlyLetters(guess).slice(0, cipher.length).join('')
  return (
    <Panel title="Secreto perfecto">
      <p className="max-w-3xl text-sm">
        Un atacante solo ve <b className="font-mono break-all">{cipher}</b>. Escribe el
        mensaje que quieras: siempre hay una clave que lo explica, así que no puede saber
        cuál es el verdadero.
      </p>
      <div className="max-w-sm">
        <TextField label="Mensaje supuesto" value={guess} onChange={setGuess} />
      </div>
      <dl className="grid w-fit grid-cols-[auto_auto] gap-x-4 gap-y-1 font-mono text-sm">
        <dt>Clave que haría falta</dt>
        <dd className="font-semibold break-all">{keyFor(cipher, fitted)}</dd>
        <dt>Con ella se lee</dt>
        <dd className="font-semibold break-all">{fitted}</dd>
      </dl>
    </Panel>
  )
}

export function VernamSimulator() {
  const [direction, setDirection] = useState<Direction>('encrypt')
  const [mode, setMode] = useState<Mode>('letters')
  const [message, setMessage] = useState('ATACAMOS')
  const [key, setKey] = useState('XMCKLQPZ')
  const [view, setView] = useState<View>('steps')
  const encrypting = direction === 'encrypt'

  const run = mode === 'letters' ? vernamLetters : vernamBits
  const { output, steps, missing } = run(message, key, direction)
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

  const generate = () => {
    const length =
      mode === 'letters'
        ? onlyLetters(message).length
        : encrypting
          ? new TextEncoder().encode(message).length
          : Math.floor(message.replace(/[^0-9a-f]/gi, '').length / 2)
    edit(setKey)(mode === 'letters' ? randomLetters(length) : randomHex(length))
  }

  return (
    <Workbench
      sidebar={
        <>
          <DirectionChoice value={direction} onChange={changeDirection} />
          <Choice
            label="Variante"
            value={mode}
            options={[
              ['letters', 'Letras (mod 26)'],
              ['bits', 'Bits (XOR)'],
            ]}
            onChange={(next) => {
              setMode(next)
              setDirection('encrypt')
              setMessage('ATACAMOS')
              setKey(next === 'letters' ? 'XMCKLQPZ' : '5A0FC3917E24B86D')
              stepper.rewind()
            }}
          />
          <TextField
            label={mode === 'letters' ? 'Clave' : 'Clave (hexadecimal)'}
            value={key}
            onChange={edit(setKey)}
          />
          <Button variant="outline" size="sm" onClick={generate}>
            <Dices /> Clave aleatoria
          </Button>
          {missing > 0 && (
            <Warning>
              La clave es corta: faltan {missing}. No se repite, así que el resto queda
              sin procesar.
            </Warning>
          )}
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
            ...(mode === 'letters' ? [['secrecy', 'Secreto perfecto'] as const] : []),
            ['history', 'Historia'],
          ]}
          onView={setView}
          letters={steps.map((s) => s.input)}
          stepper={stepper}
        />
      }
    >
      {view === 'history' ? (
        <History story="vernam" />
      ) : !step ? (
        <Empty />
      ) : view === 'secrecy' && mode === 'letters' ? (
        <Secrecy cipher={encrypting ? output : onlyLetters(message).join('')} />
      ) : (
        <Panel
          title={`${mode === 'letters' ? 'Letra' : 'Byte'} ${stepper.current + 1} de ${steps.length}`}
        >
          <p className="font-display text-4xl font-semibold">
            {step.input} <span className="text-brass">→</span> {step.output}
          </p>
          <Detail step={step} mode={mode} encrypting={encrypting} />
        </Panel>
      )}
    </Workbench>
  )
}
