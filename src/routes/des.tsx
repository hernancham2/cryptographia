import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { DesSimulator } from '@/features/des/components/DesSimulator'

export const Route = createFileRoute('/des')({
  head: () => ({ meta: [{ title: 'DES · Cryptographia' }] }),
  component: DesPage,
})

function DesPage() {
  return (
    <SimulatorPage id="des">
      <DesSimulator />
    </SimulatorPage>
  )
}
