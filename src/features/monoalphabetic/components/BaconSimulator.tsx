import { useState } from 'react'
import type { Direction } from '@/lib/alphabet'
import {
  bitsFromCover,
  codeOf,
  decode,
  disguise,
  encode,
  lettersOf,
  parseBits,
} from '@/features/monoalphabetic/engine/bacon'
import type { Variant } from '@/features/monoalphabetic/engine/bacon'
import { cn } from '@/lib/utils'
import { History } from './History'
import { useStepper } from '@/components/workbench/useStepper'
import {
  Choice,
  DirectionChoice,
  Empty,
  MessageField,
  Panel,
  Result,
  Toolbar,
  Workbench,
} from '@/components/workbench/Workbench'

type View = 'steps' | 'key' | 'history'
type Format = 'groups' | 'cover'

const COVER =
  'La reunión de esta tarde se celebrará en la biblioteca del colegio, junto a la sala de mapas, y conviene llegar con tiempo suficiente para repasar los apuntes antes de empezar.'

export function BaconSimulator() {
  const [direction, setDirection] = useState<Direction>('encrypt')
  const [message, setMessage] = useState('HUYE')
  const [variant, setVariant] = useState<Variant>('classic')
  const [format, setFormat] = useState<Format>('groups')
  const [cover, setCover] = useState(COVER)
  const [view, setView] = useState<View>('steps')
  const encrypting = direction === 'encrypt'

  const decoded = decode(
    format === 'groups' ? parseBits(message) : bitsFromCover(message),
    variant,
  )
  const items = encrypting ? encode(message, variant) : decoded.items
  const hidden = disguise(items.map((i) => i.code).join(''), cover)
  const output = !encrypting
    ? decoded.items.map((i) => i.letter).join('')
    : format === 'groups'
      ? items.map((i) => i.code).join(' ')
      : hidden.text

  const stepper = useStepper(items.length)
  const item = items[stepper.current]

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
              value={variant}
              options={[
                ['classic', 'Original (24)'],
                ['modern', 'Moderno (26)'],
              ]}
              onChange={setVariant}
            />
            {variant === 'classic' && (
              <p className="text-xs text-muted-foreground">
                I y J comparten código, igual que U y V.
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <h2 className="text-sm font-semibold">Forma del cifrado</h2>
            <Choice
              label="Forma del cifrado"
              value={format}
              options={[
                ['groups', 'Grupos a/b'],
                ['cover', 'Texto camuflado'],
              ]}
              onChange={(next) => {
                setFormat(next)
                if (!encrypting) setMessage('')
                stepper.rewind()
              }}
            />
            {format === 'cover' && (
              <p className="text-xs text-muted-foreground">
                Una minúscula vale a y una mayúscula vale b.
              </p>
            )}
          </div>
          <MessageField
            label={encrypting ? 'Mensaje' : 'Texto cifrado'}
            value={message}
            onChange={(value) => {
              setMessage(value)
              stepper.rewind()
            }}
          />
          {encrypting && format === 'cover' && (
            <>
              <MessageField
                id="cover"
                label="Texto tapadera"
                value={cover}
                onChange={setCover}
              />
              {hidden.missing > 0 && (
                <p className="text-xs text-destructive">
                  Faltan {hidden.missing} letras en el texto tapadera.
                </p>
              )}
            </>
          )}
          <Result text={output} />
          {!encrypting && decoded.leftover > 0 && (
            <p className="text-xs text-destructive">
              Sobran {decoded.leftover} signos que no completan un grupo de cinco.
            </p>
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
          letters={items.map((i) => i.letter)}
          stepper={stepper}
        />
      }
    >
      {view === 'history' ? (
        <History story="bacon" />
      ) : view === 'key' ? (
        <Panel title="Clave">
          <div className="flex flex-wrap gap-2">
            {Array.from(lettersOf(variant), (letter) => (
              <div
                key={letter}
                className={cn(
                  'rounded-md border bg-background px-2 py-1 font-mono text-xs',
                  letter === item?.letter && 'border-primary bg-accent',
                )}
              >
                <b>{letter}</b> {codeOf(letter, variant)}
              </div>
            ))}
          </div>
        </Panel>
      ) : !item ? (
        <Empty />
      ) : (
        <Panel title={`Letra ${stepper.current + 1} de ${items.length}`}>
          <p className="font-display text-4xl font-semibold">
            {encrypting ? item.letter : item.code} <span className="text-brass">→</span>{' '}
            {encrypting ? item.code : item.letter}
          </p>
          <div className="flex gap-1">
            {Array.from(item.code, (bit, i) => (
              <div
                key={i}
                className="flex w-10 flex-col items-center rounded-md border bg-background py-1 font-mono"
              >
                <span className="text-lg font-semibold">{bit}</span>
                <span className="text-xs text-muted-foreground">{16 >> i}</span>
              </div>
            ))}
          </div>
          <p className="text-sm">
            Leyendo a = 0 y b = 1, el grupo vale{' '}
            <b>{parseInt(item.code.replace(/a/g, '0').replace(/b/g, '1'), 2)}</b>: la
            posición de la letra en este alfabeto, contando desde A = 0.
          </p>
        </Panel>
      )}
    </Workbench>
  )
}
