/** Bífido (cuadrado) y trífido (cubo): solo cambia el número de coordenadas. */
import { useState } from 'react'
import { KeySquare } from '@/components/workbench/KeySquare'
import { useStepper } from '@/components/workbench/useStepper'
import { Panel, Slider, TextField } from '@/components/workbench/Workbench'
import { coordinates, delastelle } from '@/features/mixed/engine/delastelle'
import type { Block, Dimension } from '@/features/mixed/engine/delastelle'
import { CipherLayout } from './CipherLayout'
import { History } from './History'
import { useCipherForm } from './useCipherForm'

const NAMES = { 2: ['Fila', 'Columna'], 3: ['Capa', 'Fila', 'Columna'] }

/** Las coordenadas del bloque escritas en columnas, y cómo se reagrupan. */
function Fractionation({
  block,
  dimension,
  encrypting,
}: {
  block: Block
  dimension: Dimension
  encrypting: boolean
}) {
  const size = block.source.length
  // Las coordenadas que forman la letra `i` del resultado.
  const groups = Array.from({ length: size }, (_, i) =>
    Array.from(
      { length: dimension },
      (_row, d) => block.sequence[encrypting ? i * dimension + d : d * size + i],
    ).join(''),
  )
  return (
    <div className="space-y-3 overflow-auto">
      <table className="text-center font-mono">
        <thead>
          <tr>
            <th />
            {Array.from(encrypting ? block.input : block.output, (c, i) => (
              <th key={i} className="w-8 border-b">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {NAMES[dimension].map((name, row) => (
            <tr key={name}>
              <th className="pr-3 text-left font-sans text-sm font-normal">{name}</th>
              {block.source.map((_, i) => (
                <td key={i}>
                  {encrypting
                    ? block.source[i][row]
                    : block.sequence[row * block.source.length + i]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm">
        {encrypting
          ? 'Leyendo por filas y agrupando de nuevo:'
          : 'Las coordenadas del criptograma, seguidas, son esas filas; leídas por columnas:'}
      </p>
      <p className="flex flex-wrap gap-2 font-mono text-sm">
        {groups.map((group, i) => (
          <span key={i} className="rounded-md border bg-background px-2 py-1">
            {group} → <b>{block.output[i]}</b>
          </span>
        ))}
      </p>
    </div>
  )
}

export function DelastelleSimulator({ dimension }: { dimension: Dimension }) {
  const form = useCipherForm('Huyan todos al amanecer')
  const [keyword, setKeyword] = useState('DELASTELLE')
  const [period, setPeriod] = useState(5)
  const { alphabet, steps, output } = delastelle(
    form.message,
    { keyword, period },
    dimension,
    form.direction,
  )
  const stepper = useStepper(steps.length)
  const step = steps[stepper.current]
  const layers = dimension === 2 ? [alphabet] : (alphabet.match(/.{9}/g) ?? [])

  return (
    <CipherLayout
      form={form}
      output={output}
      items={steps.map((s) => s.input)}
      stepper={stepper}
      history={<History story={dimension === 2 ? 'bifid' : 'trifid'} />}
      controls={
        <>
          <TextField label="Palabra clave" value={keyword} onChange={setKeyword} />
          <Slider
            label="Tamaño del bloque"
            value={period}
            min={2}
            max={10}
            onChange={(value) => {
              setPeriod(value)
              stepper.rewind()
            }}
          />
        </>
      }
      notes={
        dimension === 2
          ? 'I y J comparten casilla; los espacios se quitan.'
          : 'El cubo tiene 26 letras y el signo +; los espacios se quitan.'
      }
    >
      {step && (
        <>
          <Panel title={`Bloque ${stepper.current + 1} de ${steps.length}`}>
            <p className="font-display text-4xl font-semibold">
              {step.input} <span className="text-brass">→</span> {step.output}
            </p>
            <Fractionation
              block={step}
              dimension={dimension}
              encrypting={form.encrypting}
            />
          </Panel>
          <Panel
            title={dimension === 2 ? 'Cuadrado de clave' : 'Las tres capas del cubo'}
          >
            <div className="flex flex-wrap gap-6">
              {layers.map((square, layer) => (
                <div key={square}>
                  {dimension === 3 && (
                    <p className="text-sm font-semibold">Capa {layer + 1}</p>
                  )}
                  <KeySquare square={square} input={step.input} />
                </div>
              ))}
            </div>
            <p className="font-mono text-xs text-muted-foreground">
              {Array.from(
                step.input,
                (c) => `${c}=${coordinates(c, alphabet, dimension).join('')}`,
              ).join('  ')}
            </p>
          </Panel>
        </>
      )}
    </CipherLayout>
  )
}
