import type { SimulatorId } from '@/catalog/simulators'
import { SimulatorHeader } from './SimulatorHeader'

/** Marco común de los simuladores: cabecera y contenido a pantalla completa. */
export function SimulatorPage({
  id,
  children,
}: {
  id: SimulatorId
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden">
      <SimulatorHeader id={id} />
      {children}
    </div>
  )
}
