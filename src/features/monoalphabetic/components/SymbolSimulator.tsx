/** Francmasón y Chaucer: cada letra se sustituye por un símbolo. */
import { Delete } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ALPHABET_26, normalize } from '@/lib/alphabet'
import type { Direction } from '@/lib/alphabet'
import { symbolOf } from '@/features/monoalphabetic/engine/chaucer'
import { glyphOf } from '@/features/monoalphabetic/engine/pigpen'
import { cn } from '@/lib/utils'
import { Glyph } from './Glyph'
import type { SymbolCipher } from './Glyph'
import { History } from './History'
import { PigpenKey } from './PigpenKey'
import { useStepper } from '@/components/workbench/useStepper'
import {
  DirectionChoice,
  Empty,
  MAX_MESSAGE,
  MessageField,
  Panel,
  Result,
  Toolbar,
  Workbench,
} from '@/components/workbench/Workbench'

type View = 'steps' | 'key' | 'history'

const SIDES = ['arriba', 'a la izquierda', 'a la derecha', 'abajo']
const ROWS = ['superior', 'central', 'inferior']
const COLUMNS = ['izquierda', 'central', 'derecha']

function describe(cipher: SymbolCipher, letter: string) {
  if (cipher === 'chaucer')
    return `A la letra ${letter} le corresponde siempre este signo.`
  const { shape, cell, dot } = glyphOf(letter)
  const place =
    shape === 'grid'
      ? `en la rejilla, fila ${ROWS[Math.floor(cell / 3)]} y columna ${COLUMNS[cell % 3]}`
      : `en el aspa, ${SIDES[cell]}`
  const extra = dot ? ' y un punto, porque está en la segunda figura de su tipo' : ''
  return `${letter} está ${place}. Se dibujan los bordes de ese hueco${extra}.`
}

/** El mensaje dibujado con símbolos; los espacios separan palabras. */
function Symbols({
  cipher,
  text,
  active,
  onSelect,
}: {
  cipher: SymbolCipher
  text: string
  active: number
  onSelect: (index: number) => void
}) {
  let index = -1
  return (
    <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
      {Array.from(text, (c, position) => {
        if (!ALPHABET_26.includes(c)) return <span key={position} className="w-4" />
        const i = ++index
        return (
          <button
            key={position}
            type="button"
            aria-label={`Símbolo ${i + 1}`}
            onClick={() => onSelect(i)}
            className={cn(
              'rounded border border-transparent p-0.5',
              i === active && 'border-primary bg-accent',
            )}
          >
            <Glyph cipher={cipher} letter={c} />
          </button>
        )
      })}
    </div>
  )
}

function SymbolKeyboard({
  cipher,
  text,
  onChange,
}: {
  cipher: SymbolCipher
  text: string
  onChange: (value: string) => void
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">
        Pulsa los símbolos recibidos
      </legend>
      <div className="grid grid-cols-6 gap-1">
        {Array.from(ALPHABET_26, (c, i) => (
          <Button
            key={c}
            variant="outline"
            size="icon-lg"
            aria-label={`Símbolo número ${i + 1}`}
            onClick={() => onChange(text + c)}
          >
            <Glyph cipher={cipher} letter={c} />
          </Button>
        ))}
      </div>
      <div className="mt-2 flex gap-1">
        <Button variant="outline" size="sm" onClick={() => onChange(`${text} `)}>
          Espacio
        </Button>
        <Button variant="outline" size="sm" onClick={() => onChange(text.slice(0, -1))}>
          <Delete /> Borrar
        </Button>
        <Button variant="outline" size="sm" onClick={() => onChange('')}>
          Vaciar
        </Button>
      </div>
    </fieldset>
  )
}

export function SymbolSimulator({ cipher }: { cipher: SymbolCipher }) {
  const [direction, setDirection] = useState<Direction>('encrypt')
  const [message, setMessage] = useState('Secreto masón')
  const [view, setView] = useState<View>('steps')
  const text = normalize(message)
  const letters = Array.from(text).filter((c) => ALPHABET_26.includes(c))
  const stepper = useStepper(letters.length)
  const letter = letters[stepper.current]
  const encrypting = direction === 'encrypt'

  const edit = (value: string) => {
    setMessage(value.slice(0, MAX_MESSAGE))
    stepper.rewind()
  }

  return (
    <Workbench
      sidebar={
        <>
          <DirectionChoice
            value={direction}
            onChange={(next) => {
              setDirection(next)
              stepper.rewind()
            }}
          />
          {encrypting ? (
            <>
              <MessageField label="Mensaje" value={message} onChange={edit} />
              {cipher === 'chaucer' && (
                <Result
                  text={Array.from(text, (c) =>
                    ALPHABET_26.includes(c) ? symbolOf(c) : c,
                  ).join('')}
                />
              )}
            </>
          ) : (
            <>
              <SymbolKeyboard cipher={cipher} text={text} onChange={edit} />
              <Result text={text} />
            </>
          )}
        </>
      }
      toolbar={
        <Toolbar
          view={view}
          views={[
            ['steps', 'Paso a paso'],
            ['key', 'Clave'],
            ['history', 'Historia'],
          ]}
          onView={setView}
          letters={letters}
          stepper={stepper}
        />
      }
    >
      {view === 'history' ? (
        <History story={cipher} />
      ) : view === 'key' ? (
        <Panel title="Clave">
          {cipher === 'pigpen' && <PigpenKey />}
          <div className="flex flex-wrap gap-2">
            {Array.from(ALPHABET_26, (c) => (
              <div
                key={c}
                className="flex flex-col items-center rounded-md border bg-background p-1.5"
              >
                <span className="font-mono text-xs font-semibold">{c}</span>
                <Glyph cipher={cipher} letter={c} />
              </div>
            ))}
          </div>
        </Panel>
      ) : !letter ? (
        <Empty />
      ) : (
        <>
          <Panel title={`Letra ${stepper.current + 1} de ${letters.length}`}>
            <p className="flex items-center gap-3 font-display text-4xl font-semibold">
              {encrypting ? (
                letter
              ) : (
                <Glyph cipher={cipher} letter={letter} className="size-12" />
              )}
              <span className="text-brass">→</span>
              {encrypting ? (
                <Glyph cipher={cipher} letter={letter} className="size-12" />
              ) : (
                letter
              )}
            </p>
            <p className="text-sm">{describe(cipher, letter)}</p>
            {cipher === 'pigpen' && <PigpenKey active={letter} />}
          </Panel>
          <Panel title="Mensaje en símbolos">
            <Symbols
              cipher={cipher}
              text={text}
              active={stepper.current}
              onSelect={stepper.select}
            />
          </Panel>
        </>
      )}
      {cipher === 'chaucer' && (
        <p className="text-xs text-muted-foreground">
          Recreación didáctica: estos signos no son los del manuscrito histórico.
        </p>
      )}
    </Workbench>
  )
}
