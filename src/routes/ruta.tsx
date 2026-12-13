import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { TranspositionSimulator } from '@/features/transposition/components/TranspositionSimulator'

export const Route = createFileRoute('/ruta')({
  head: () => ({ meta: [{ title: 'Por ruta · Cryptographia' }] }),
  component: RutaPage,
})

function RutaPage() {
  return (
    <SimulatorPage id="route">
      <TranspositionSimulator method="route" />
    </SimulatorPage>
  )
}
