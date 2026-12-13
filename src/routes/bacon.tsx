import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { BaconSimulator } from '@/features/monoalphabetic/components/BaconSimulator'

export const Route = createFileRoute('/bacon')({
  head: () => ({ meta: [{ title: 'Bacon · Cryptographia' }] }),
  component: BaconPage,
})

function BaconPage() {
  return (
    <SimulatorPage id="bacon">
      <BaconSimulator />
    </SimulatorPage>
  )
}
