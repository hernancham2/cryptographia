import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { TranspositionSimulator } from '@/features/transposition/components/TranspositionSimulator'

export const Route = createFileRoute('/columnar-doble')({
  head: () => ({ meta: [{ title: 'Columnar doble · Cryptographia' }] }),
  component: ColumnarDoblePage,
})

function ColumnarDoblePage() {
  return (
    <SimulatorPage id="double">
      <TranspositionSimulator method="double" />
    </SimulatorPage>
  )
}
