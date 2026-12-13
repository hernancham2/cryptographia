/** Los seis métodos comparten interfaz; cambian la clave y la forma de la rejilla. */
import { useState } from 'react'
import { GridTable } from '@/components/workbench/GridTable'
import { useStepper } from '@/components/workbench/useStepper'
import {
  Choice,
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
import type { Route } from '@/features/transposition/engine/layouts'
import { clean, trace, transpose } from '@/features/transposition/engine/transpose'
import type { Spec } from '@/features/transposition/engine/transpose'
import type { Direction } from '@/lib/alphabet'
import { History } from './History'

export type Method = Spec['method']
type View = 'steps' | 'history'

const ROUTES: [Route, string][] = [
  ['spiral', 'Espiral desde arriba a la izquierda'],
  ['spiralRight', 'Espiral desde arriba a la derecha'],
  ['snake', 'Columnas en serpiente'],
  ['diagonal', 'Diagonales'],
]

const HOW: Record<Method, string> = {
  scytale:
    'Cada renglón es una cara de la vara. Se escribe a lo largo y se lee por columnas.',
  railfence: 'Se escribe en zigzag entre los raíles y se lee un raíl tras otro.',
  columnar: 'Se escribe por filas bajo la clave y se leen las columnas por turno.',
  double: 'El resultado de la primera tabla se vuelve a escribir bajo la segunda clave.',
  route: 'Se escribe por filas y se lee siguiendo la ruta.',
  interrupted:
    'La fila 1 termina bajo la columna de turno 1, la fila 2 bajo la de turno 2, y así. Se lee por columnas.',
}

export function TranspositionSimulator({ method }: { method: Method }) {
  const [direction, setDirection] = useState<Direction>('encrypt')
  const [message, setMessage] = useState('Nos vemos en el puente al anochecer')
  const [amount, setAmount] = useState(method === 'railfence' ? 3 : 4)
  const [key, setKey] = useState('SECRETO')
  const [secondKey, setSecondKey] = useState('CLAVE')
  const [pad, setPad] = useState<'yes' | 'no'>('no')
  const [route, setRoute] = useState<Route>('spiral')
  const [view, setView] = useState<View>('steps')
  const encrypting = direction === 'encrypt'

  const spec: Spec =
    method === 'scytale'
      ? { method, faces: amount }
      : method === 'railfence'
        ? { method, rails: amount }
        : method === 'route'
          ? { method, width: amount, route }
          : method === 'interrupted'
            ? { method, key }
            : method === 'columnar'
              ? { method, key, pad: pad === 'yes' }
              : { method, key, secondKey, pad: pad === 'yes' }

  const { output, stages } = transpose(message, spec, direction)
  const length = stages[0]?.input.length ?? 0
  const cipher = encrypting ? output : clean(message).join('')
  const stepper = useStepper(stages.length ? length : 0)
  // Posiciones que ocupa, en cada pasada, cada letra del criptograma.
  const paths = Array.from({ length: stages.length ? length : 0 }, (_, i) =>
    trace(stages, i),
  )
  const path = paths[stepper.current]

  const edit =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value)
      stepper.rewind()
    }

  const changeDirection = (next: Direction) => {
    if (next === direction) return
    setMessage(output)
    setDirection(next)
    stepper.rewind()
  }

  const usesKey = method === 'columnar' || method === 'double' || method === 'interrupted'

  return (
    <Workbench
      sidebar={
        <>
          <DirectionChoice value={direction} onChange={changeDirection} />
          {(method === 'scytale' || method === 'railfence' || method === 'route') && (
            <Slider
              label={
                method === 'scytale'
                  ? 'Caras de la vara'
                  : method === 'railfence'
                    ? 'Raíles'
                    : 'Ancho de la tabla'
              }
              value={amount}
              min={2}
              max={10}
              onChange={edit(setAmount)}
            />
          )}
          {method === 'route' && (
            <label className="block space-y-1.5 text-sm font-semibold">
              Ruta de lectura
              <select
                value={route}
                onChange={(e) => edit(setRoute)(e.target.value as Route)}
                className="h-9 w-full rounded-md border bg-background px-2 text-sm font-normal"
              >
                {ROUTES.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {usesKey && (
            <TextField
              label={method === 'double' ? 'Primera clave' : 'Palabra clave'}
              value={key}
              onChange={edit(setKey)}
            />
          )}
          {method === 'double' && (
            <TextField
              label="Segunda clave"
              value={secondKey}
              onChange={edit(setSecondKey)}
            />
          )}
          {(method === 'columnar' || method === 'double') && encrypting && (
            <Choice
              label="Relleno"
              value={pad}
              options={[
                ['no', 'Sin relleno'],
                ['yes', 'Completar con X'],
              ]}
              onChange={edit(setPad)}
            />
          )}
          {usesKey && !stages.length && clean(message).length > 0 && (
            <Warning>Escribe una clave con al menos una letra o cifra.</Warning>
          )}
          <MessageField
            label={encrypting ? 'Mensaje' : 'Texto cifrado'}
            value={message}
            onChange={edit(setMessage)}
          />
          <Result text={output} />
          <p className="border-t pt-3 text-xs leading-relaxed text-muted-foreground">
            Solo se cifran letras y cifras: los espacios y signos se quitan.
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
          letters={path ? Array.from(cipher) : []}
          stepper={stepper}
        />
      }
    >
      {view === 'history' ? (
        <History story={method} />
      ) : !path ? (
        <Empty />
      ) : (
        <>
          <Panel title={`Letra ${stepper.current + 1} de ${length} del criptograma`}>
            <p className="font-display text-4xl font-semibold">
              {cipher[stepper.current]}
            </p>
            <p className="text-sm">
              {encrypting ? 'Sale de la' : 'Vuelve a la'} posición <b>{path[0] + 1}</b>{' '}
              del mensaje {encrypting ? 'y pasa a la' : 'desde la'} posición{' '}
              <b>{stepper.current + 1}</b> del criptograma. La letra no cambia, solo de
              lugar.
            </p>
            <p className="text-sm text-muted-foreground">{HOW[method]}</p>
          </Panel>
          {stages.map((stage, s) => (
            <Panel
              key={s}
              title={
                stages.length > 1
                  ? `Tabla ${s + 1}: ${s ? 'segunda' : 'primera'} clave`
                  : 'Tabla'
              }
            >
              <GridTable
                stage={stage}
                current={path[s]}
                done={new Set(paths.slice(0, stepper.current).map((p) => p[s]))}
                hidePending={!encrypting}
              />
            </Panel>
          ))}
        </>
      )}
    </Workbench>
  )
}
