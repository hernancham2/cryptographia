import { codeToBits, codeToSymbol } from '@/features/lorenz/engine/baudot'
import type { Model, Step } from '@/features/lorenz/engine/machine'
import { cn } from '@/lib/utils'

export const GREEK = { chi: 'χ', psi: 'ψ', mu: 'μ' }

function Row({
  label,
  code,
  strong,
  operator,
}: {
  label: string
  code: number
  strong?: boolean
  operator?: boolean
}) {
  return (
    <tr className={cn(strong && 'border-t-2 border-foreground/40 font-bold')}>
      <th className="pr-3 text-left font-sans font-semibold whitespace-nowrap">
        <span className="inline-block w-4 text-muted-foreground">
          {operator ? '⊕' : ''}
        </span>
        {label}
      </th>
      {codeToBits(code).map((bit, i) => (
        <td key={i} className={cn('w-8 text-center', bit === 1 && 'bg-brass/25')}>
          {bit}
        </td>
      ))}
      <td className="pl-4 font-bold">{codeToSymbol(code)}</td>
    </tr>
  )
}

export function StepDetail({ step, model }: { step: Step; model: Model }) {
  return (
    <section className="space-y-3 rounded-lg border bg-card p-4">
      <h3 className="font-display text-base font-semibold">
        Carácter {codeToSymbol(step.input)} → {codeToSymbol(step.output)}
      </h3>
      <div className="overflow-x-auto">
        <table className="font-mono text-sm leading-7">
          <thead className="font-sans text-xs text-muted-foreground">
            <tr>
              <th className="text-left font-normal">Impulso</th>
              {[1, 2, 3, 4, 5].map((n) => (
                <th key={n} className="font-normal">
                  {n}
                </th>
              ))}
              <th className="pl-4 text-left font-normal">Símbolo</th>
            </tr>
          </thead>
          <tbody>
            <Row label="χ (chi)" code={step.chi} />
            <Row label="ψ (psi)" code={step.psi} operator />
            <Row label="Clave = χ ⊕ ψ" code={step.key} strong />
            <Row label="Entrada" code={step.input} operator />
            <Row label="Salida" code={step.output} strong />
          </tbody>
        </table>
      </div>
      <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
        Cada columna se suma sin acarreo (XOR): bits iguales dan 0 y distintos dan 1.
        Después de este carácter las ruedas χ avanzan una posición y las ψ{' '}
        <strong className="text-foreground">
          {step.psiMoves ? 'también avanzan' : 'no se mueven'}
        </strong>
        , porque la rueda motora{model === 'sz40' ? ' μ37' : ''} está en{' '}
        {step.psiMoves ? 1 : 0}.
        {model === 'sz40' &&
          ` La rueda μ61 avanza siempre y μ37 ${step.mu37Moves ? 'avanza' : 'se queda quieta'}.`}
      </p>
    </section>
  )
}

export function StepTable({
  steps,
  current,
  model,
  onSelect,
}: {
  steps: Step[]
  current: number
  model: Model
  onSelect: (index: number) => void
}) {
  // En la práctica las cinco ruedas de cada grupo van a la par; en el SZ40 no.
  const at = (positions: number[]) =>
    model === 'practice' ? String(positions[0]) : positions.join(' ')
  const headers = [
    'k',
    'Entrada',
    'Posición χ',
    'Posición ψ',
    model === 'practice' ? 'Motor' : 'μ61 μ37',
    'Clave',
    'Salida',
  ]

  return (
    <section className="space-y-2 rounded-lg border bg-card p-4">
      <h3 className="font-display text-base font-semibold">Tabla del mensaje</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-center font-mono text-xs">
          <thead className="font-sans">
            <tr>
              {headers.map((h) => (
                <th key={h} className="border px-2 py-1">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {steps.map((step, k) => (
              <tr key={k} className={cn(k === current && 'bg-accent font-bold')}>
                <td className="border px-2">
                  <button
                    type="button"
                    aria-label={`Ver carácter ${k}`}
                    onClick={() => onSelect(k)}
                    className="w-full underline-offset-2 hover:underline"
                  >
                    {k}
                  </button>
                </td>
                <td className="border px-2">{codeToSymbol(step.input)}</td>
                <td className="border px-2 whitespace-nowrap">
                  {at(step.positions.chi)}
                </td>
                <td className="border px-2 whitespace-nowrap">
                  {at(step.positions.psi)}
                </td>
                <td className="border px-2 whitespace-nowrap">
                  {step.positions.mu.join(' ')}
                </td>
                <td className="border px-2">{codeToBits(step.key).join('')}</td>
                <td className="border px-2">{codeToSymbol(step.output)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
