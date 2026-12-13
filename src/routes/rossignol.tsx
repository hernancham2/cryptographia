import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { RossignolSimulator } from '@/features/mixed/components/RossignolSimulator'

export const Route = createFileRoute('/rossignol')({
  head: () => ({ meta: [{ title: 'Rossignol · Cryptographia' }] }),
  component: RossignolPage,
})

function RossignolPage() {
  return (
    <SimulatorPage id="rossignol">
      <RossignolSimulator />
    </SimulatorPage>
  )
}
