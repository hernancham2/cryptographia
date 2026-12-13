import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { TranspositionSimulator } from '@/features/transposition/components/TranspositionSimulator'

export const Route = createFileRoute('/rail-fence')({
  head: () => ({ meta: [{ title: 'Rail Fence · Cryptographia' }] }),
  component: RailFencePage,
})

function RailFencePage() {
  return (
    <SimulatorPage id="railfence">
      <TranspositionSimulator method="railfence" />
    </SimulatorPage>
  )
}
