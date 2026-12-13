import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { PolybiusSimulator } from '@/features/polygraphic/components/PolybiusSimulator'

export const Route = createFileRoute('/polibio')({
  head: () => ({ meta: [{ title: 'Polibio · Cryptographia' }] }),
  component: PolibioPage,
})

function PolibioPage() {
  return (
    <SimulatorPage id="polybius">
      <PolybiusSimulator />
    </SimulatorPage>
  )
}
