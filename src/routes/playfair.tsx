import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { PlayfairSimulator } from '@/features/polygraphic/components/PlayfairSimulator'

export const Route = createFileRoute('/playfair')({
  head: () => ({ meta: [{ title: 'Playfair · Cryptographia' }] }),
  component: PlayfairPage,
})

function PlayfairPage() {
  return (
    <SimulatorPage id="playfair">
      <PlayfairSimulator />
    </SimulatorPage>
  )
}
