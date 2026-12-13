import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { LorenzSimulator } from '@/features/lorenz/components/LorenzSimulator'

export const Route = createFileRoute('/lorenz')({
  head: () => ({ meta: [{ title: 'Lorenz SZ40/42 · Cryptographia' }] }),
  component: LorenzPage,
})

function LorenzPage() {
  return (
    <SimulatorPage id="lorenz">
      <LorenzSimulator />
    </SimulatorPage>
  )
}
