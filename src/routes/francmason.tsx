import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { SymbolSimulator } from '@/features/monoalphabetic/components/SymbolSimulator'

export const Route = createFileRoute('/francmason')({
  head: () => ({ meta: [{ title: 'Francmasón · Cryptographia' }] }),
  component: FrancmasonPage,
})

function FrancmasonPage() {
  return (
    <SimulatorPage id="pigpen">
      <SymbolSimulator cipher="pigpen" />
    </SimulatorPage>
  )
}
