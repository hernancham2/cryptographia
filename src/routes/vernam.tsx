import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { VernamSimulator } from '@/features/polyalphabetic/components/VernamSimulator'

export const Route = createFileRoute('/vernam')({
  head: () => ({ meta: [{ title: 'Vernam · Cryptographia' }] }),
  component: VernamPage,
})

function VernamPage() {
  return (
    <SimulatorPage id="vernam">
      <VernamSimulator />
    </SimulatorPage>
  )
}
