import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { TranspositionSimulator } from '@/features/transposition/components/TranspositionSimulator'

export const Route = createFileRoute('/interrumpida')({
  head: () => ({ meta: [{ title: 'Interrumpida · Cryptographia' }] }),
  component: InterrumpidaPage,
})

function InterrumpidaPage() {
  return (
    <SimulatorPage id="interrupted">
      <TranspositionSimulator method="interrupted" />
    </SimulatorPage>
  )
}
