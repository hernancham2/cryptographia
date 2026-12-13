import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { TranspositionSimulator } from '@/features/transposition/components/TranspositionSimulator'

export const Route = createFileRoute('/columnar')({
  head: () => ({ meta: [{ title: 'Columnar simple · Cryptographia' }] }),
  component: ColumnarPage,
})

function ColumnarPage() {
  return (
    <SimulatorPage id="columnar">
      <TranspositionSimulator method="columnar" />
    </SimulatorPage>
  )
}
