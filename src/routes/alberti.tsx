import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { AlbertiSimulator } from '@/features/polyalphabetic/components/AlbertiSimulator'

export const Route = createFileRoute('/alberti')({
  head: () => ({ meta: [{ title: 'Alberti · Cryptographia' }] }),
  component: AlbertiPage,
})

function AlbertiPage() {
  return (
    <SimulatorPage id="alberti">
      <AlbertiSimulator />
    </SimulatorPage>
  )
}
