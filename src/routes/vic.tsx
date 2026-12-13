import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { VicSimulator } from '@/features/mixed/components/VicSimulator'

export const Route = createFileRoute('/vic')({
  head: () => ({ meta: [{ title: 'VIC · Cryptographia' }] }),
  component: VicPage,
})

function VicPage() {
  return (
    <SimulatorPage id="vic">
      <VicSimulator />
    </SimulatorPage>
  )
}
