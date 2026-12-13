import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { DelastelleSimulator } from '@/features/mixed/components/DelastelleSimulator'

export const Route = createFileRoute('/bifido')({
  head: () => ({ meta: [{ title: 'Bífido · Cryptographia' }] }),
  component: BifidoPage,
})

function BifidoPage() {
  return (
    <SimulatorPage id="bifid">
      <DelastelleSimulator dimension={2} />
    </SimulatorPage>
  )
}
