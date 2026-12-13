import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { ShiftSimulator } from '@/features/monoalphabetic/components/ShiftSimulator'

export const Route = createFileRoute('/atbash')({
  head: () => ({ meta: [{ title: 'Atbash · Cryptographia' }] }),
  component: AtbashPage,
})

function AtbashPage() {
  return (
    <SimulatorPage id="atbash">
      <ShiftSimulator method="atbash" />
    </SimulatorPage>
  )
}
