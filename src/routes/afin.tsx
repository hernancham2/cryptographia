import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { ShiftSimulator } from '@/features/monoalphabetic/components/ShiftSimulator'

export const Route = createFileRoute('/afin')({
  head: () => ({ meta: [{ title: 'Afín · Cryptographia' }] }),
  component: AfinPage,
})

function AfinPage() {
  return (
    <SimulatorPage id="affine">
      <ShiftSimulator method="affine" />
    </SimulatorPage>
  )
}
