import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { DesSimulator } from '@/features/des/components/DesSimulator'

export const Route = createFileRoute('/triple-des')({
  head: () => ({ meta: [{ title: 'Triple DES · Cryptographia' }] }),
  component: TripleDesPage,
})

function TripleDesPage() {
  return (
    <SimulatorPage id="triple">
      <DesSimulator triple />
    </SimulatorPage>
  )
}
