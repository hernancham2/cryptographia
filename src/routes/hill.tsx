import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { HillSimulator } from '@/features/polygraphic/components/HillSimulator'

export const Route = createFileRoute('/hill')({
  head: () => ({ meta: [{ title: 'Hill · Cryptographia' }] }),
  component: HillPage,
})

function HillPage() {
  return (
    <SimulatorPage id="hill">
      <HillSimulator />
    </SimulatorPage>
  )
}
