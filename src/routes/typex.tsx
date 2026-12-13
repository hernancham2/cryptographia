import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { RotorSimulator } from '@/features/rotor-machines/components/RotorSimulator'

export const Route = createFileRoute('/typex')({
  head: () => ({ meta: [{ title: 'Typex · Cryptographia' }] }),
  component: TypexPage,
})

function TypexPage() {
  return (
    <SimulatorPage id="typex">
      <RotorSimulator machine="typex" />
    </SimulatorPage>
  )
}
