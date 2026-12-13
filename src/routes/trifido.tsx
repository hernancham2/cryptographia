import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { DelastelleSimulator } from '@/features/mixed/components/DelastelleSimulator'

export const Route = createFileRoute('/trifido')({
  head: () => ({ meta: [{ title: 'Trífido · Cryptographia' }] }),
  component: TrifidoPage,
})

function TrifidoPage() {
  return (
    <SimulatorPage id="trifid">
      <DelastelleSimulator dimension={3} />
    </SimulatorPage>
  )
}
