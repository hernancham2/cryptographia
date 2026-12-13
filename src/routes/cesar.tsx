import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { ShiftSimulator } from '@/features/monoalphabetic/components/ShiftSimulator'

export const Route = createFileRoute('/cesar')({
  head: () => ({ meta: [{ title: 'César · Cryptographia' }] }),
  component: CesarPage,
})

function CesarPage() {
  return (
    <SimulatorPage id="caesar">
      <ShiftSimulator method="caesar" />
    </SimulatorPage>
  )
}
