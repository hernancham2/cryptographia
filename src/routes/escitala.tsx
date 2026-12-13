import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { TranspositionSimulator } from '@/features/transposition/components/TranspositionSimulator'

export const Route = createFileRoute('/escitala')({
  head: () => ({ meta: [{ title: 'Escítala · Cryptographia' }] }),
  component: EscitalaPage,
})

function EscitalaPage() {
  return (
    <SimulatorPage id="scytale">
      <TranspositionSimulator method="scytale" />
    </SimulatorPage>
  )
}
