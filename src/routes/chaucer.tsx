import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { SymbolSimulator } from '@/features/monoalphabetic/components/SymbolSimulator'

export const Route = createFileRoute('/chaucer')({
  head: () => ({ meta: [{ title: 'Chaucer · Cryptographia' }] }),
  component: ChaucerPage,
})

function ChaucerPage() {
  return (
    <SimulatorPage id="chaucer">
      <SymbolSimulator cipher="chaucer" />
    </SimulatorPage>
  )
}
