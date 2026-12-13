import { useState } from 'react'
import { GridTable } from '@/components/workbench/GridTable'
import { useStepper } from '@/components/workbench/useStepper'
import { Panel, TextField, Warning } from '@/components/workbench/Workbench'
import { BLANKS, checkerboard, vic } from '@/features/mixed/engine/vic'
import { cn } from '@/lib/utils'
import { CipherLayout } from './CipherLayout'
import { History } from './History'
import { useCipherForm } from './useCipherForm'

function Checkerboard({
  rows,
  active,
}: {
  rows: ReturnType<typeof checkerboard>['rows']
  active: string
}) {
  return (
    <table className="border-separate border-spacing-1 text-center font-mono">
      <tbody>
        <tr className="text-xs text-muted-foreground">
          <th />
          {Array.from({ length: 10 }, (_, i) => (
            <th key={i}>{i}</th>
          ))}
        </tr>
        {rows.map((row, r) => (
          <tr key={r}>
            <th className="pr-1 text-xs text-muted-foreground">
              {r ? BLANKS[r - 1] : ''}
            </th>
            {row.map((symbol, column) => (
              <td
                key={column}
                className={cn(
                  'size-9 rounded-md border bg-background',
                  !symbol && 'bg-muted',
                  symbol === active &&
                    'border-primary bg-primary text-primary-foreground',
                )}
              >
                {symbol}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Los dígitos del tablero, la clave y la suma, alineados. */
function Addition({
  rows,
  from,
  to,
}: {
  rows: [string, number[]][]
  from: number
  to: number
}) {
  return (
    <div className="overflow-auto pb-1">
      <table className="font-mono text-sm">
        <tbody>
          {rows.map(([label, values], r) => (
            <tr key={label} className={cn(r === 2 && 'border-t font-semibold')}>
              <th className="pr-4 text-left font-sans whitespace-nowrap">{label}</th>
              {values.map((v, i) => (
                <td
                  key={i}
                  className={cn('w-6 text-center', i >= from && i < to && 'bg-accent')}
                >
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function VicSimulator() {
  const form = useCipherForm('Nos vemos en el parque.')
  const [keyword, setKeyword] = useState('MOSCU')
  const [seed, setSeed] = useState('19531')
  const [columnKey, setColumnKey] = useState('NIEVE')
  const run = vic(form.message, { keyword, seed, columnKey }, form.direction)
  const { board, output, letters, digits, key, added, table } = run
  const stepper = useStepper(letters.length)
  const step = letters[stepper.current]
  // Posición del primer dígito del signo activo.
  const start = letters
    .slice(0, stepper.current)
    .reduce((sum, l) => sum + l.code.length, 0)
  const end = start + (step?.code.length ?? 0)

  return (
    <CipherLayout
      form={form}
      output={output}
      items={letters.map((l) => (l.symbol === '/' ? '␣' : l.symbol))}
      stepper={stepper}
      history={<History story="vic" />}
      controls={
        <>
          <TextField label="Clave del tablero" value={keyword} onChange={setKeyword} />
          <TextField label="Semilla numérica" value={seed} onChange={setSeed} />
          <TextField
            label="Clave de columnas"
            value={columnKey}
            onChange={setColumnKey}
          />
          {seed.replace(/\D/g, '').length < 2 && (
            <Warning>La semilla necesita al menos dos dígitos.</Warning>
          )}
        </>
      }
      notes="Versión simplificada. Se cifran letras, puntos y espacios (/); el tablero no tiene cifras ni Ñ."
    >
      {step && table && (
        <>
          <Panel title={`Signo ${stepper.current + 1} de ${letters.length}`}>
            <p className="font-display text-4xl font-semibold">
              {form.encrypting ? step.symbol : step.code}{' '}
              <span className="text-brass">→</span>{' '}
              {form.encrypting ? step.code : step.symbol}
            </p>
          </Panel>
          <Panel title="1. Tablero escalonado">
            <Checkerboard rows={board.rows} active={step.symbol} />
          </Panel>
          <Panel
            title={`2. Suma en cadena: ${form.encrypting ? 'se suma' : 'se resta'} la clave, sin llevar`}
          >
            <Addition
              rows={[
                [
                  form.encrypting ? 'Del tablero' : 'Tras las columnas',
                  form.encrypting ? digits : added,
                ],
                ['Clave', key],
                [form.encrypting ? 'Suma' : 'Resta', form.encrypting ? added : digits],
              ]}
              from={start}
              to={end}
            />
          </Panel>
          <Panel title="3. Transposición columnar">
            <GridTable
              stage={table}
              done={new Set(Array.from({ length: end - start }, (_, i) => start + i))}
              hidePending={false}
            />
          </Panel>
        </>
      )}
    </CipherLayout>
  )
}
