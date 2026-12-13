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
import {
  determinant,
  hill,
  inverse,
  matrixFromWord,
} from '@/features/polygraphic/engine/hill'
import type { Matrix } from '@/features/polygraphic/engine/hill'
import { ALPHABET_26, ALPHABET_27 } from '@/lib/alphabet'
import type { Direction } from '@/lib/alphabet'
import { mod, modInverse } from '@/lib/modular'
import { History } from './History'

type View = 'steps' | 'matrix' | 'history'

const DEFAULT_WORD = { '2': 'DDCF', '3': 'GYBNQKURP' }

function MatrixView({ matrix }: { matrix: Matrix }) {
  return (
    <table className="inline-table border-x-2 border-foreground/60 font-mono">
      <tbody>
        {matrix.map((line, i) => (
          <tr key={i}>
            {line.map((value, j) => (
              <td key={j} className="min-w-9 px-2 py-0.5 text-right">
                {value}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function HillSimulator() {
  const [direction, setDirection] = useState<Direction>('encrypt')
  const [message, setMessage] = useState('Ayuda pronto')
  const [order, setOrder] = useState<'2' | '3'>('2')
  const [word, setWord] = useState(DEFAULT_WORD['2'])
  const [size, setSize] = useState<'26' | '27'>('26')
  const [view, setView] = useState<View>('steps')
  const alphabet = size === '26' ? ALPHABET_26 : ALPHABET_27
  const m = alphabet.length
  const encrypting = direction === 'encrypt'

  const key = matrixFromWord(word, Number(order), alphabet)
  const run = key ? hill(message, key, alphabet, direction) : null
  const steps = run?.steps ?? []
  const output = run?.output ?? ''
  const det = key ? mod(determinant(key), m) : 0
  const keyInverse = key ? inverse(key, m) : null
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
            label="Tamaño de la matriz"
            value={order}
            options={[
              ['2', 'Matriz 2×2'],
              ['3', 'Matriz 3×3'],
            ]}
            onChange={(next) => {
              setOrder(next)
              setWord(DEFAULT_WORD[next])
              stepper.rewind()
            }}
          />
          <Choice
            label="Alfabeto"
            value={size}
            options={[
              ['26', 'A–Z (26)'],
              ['27', 'Con Ñ (27)'],
            ]}
            onChange={(next) => {
              setSize(next)
              stepper.rewind()
            }}
          />
          <TextField label="Palabra clave" value={word} onChange={edit(setWord)} />
          {key && (
            <div className="flex items-center gap-2 text-sm">
              <b>K =</b>
              <MatrixView matrix={key} />
            </div>
          )}
          {!keyInverse && (
            <Warning>
              Esta clave no sirve: su determinante ({det}) no tiene inverso módulo {m},
              así que no se podría descifrar. Prueba otra palabra.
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
            ['matrix', 'Matriz inversa'],
            ['history', 'Historia'],
          ]}
          onView={setView}
          letters={steps.map((s) => s.input)}
          stepper={stepper}
        />
      }
    >
      {view === 'history' ? (
        <History story="hill" />
      ) : view === 'matrix' ? (
        <Panel title="Cómo se obtiene la clave de descifrado">
          {key && keyInverse ? (
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              <li>
                det(K) mod {m} = <b>{det}</b>.
              </li>
              <li>
                Su inverso módulo {m} es <b>{modInverse(det, m)}</b>, porque {det} ×{' '}
                {modInverse(det, m)} ≡ 1.
              </li>
              <li>
                K⁻¹ = {modInverse(det, m)} × adj(K) mod {m} ={' '}
                <span className="inline-block align-middle">
                  <MatrixView matrix={keyInverse} />
                </span>
              </li>
            </ol>
          ) : (
            <p className="text-sm">Esta matriz no tiene inversa módulo {m}.</p>
          )}
        </Panel>
      ) : !step || !run?.matrix ? (
        <Empty />
      ) : (
        <Panel title={`Bloque ${stepper.current + 1} de ${steps.length}`}>
          <p className="font-display text-4xl font-semibold">
            {step.input} <span className="text-brass">→</span> {step.output}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <b>{encrypting ? 'K' : 'K⁻¹'} · P =</b>
            <MatrixView matrix={run.matrix} />
            <MatrixView matrix={step.vector.map((v) => [v])} />
            <b>=</b>
            <MatrixView matrix={step.sums.map((v) => [v])} />
            <b>mod {m} =</b>
            <MatrixView matrix={step.result.map((v) => [v])} />
          </div>
          <p className="text-sm">
            Las letras {step.input} valen {step.vector.join(', ')}; el resultado{' '}
            {step.result.join(', ')} es {step.output}. Si el mensaje no completa un
            bloque, se rellena con X.
          </p>
        </Panel>
      )}
    </Workbench>
  )
}
