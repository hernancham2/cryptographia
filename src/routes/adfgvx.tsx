import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { AdfgvxSimulator } from '@/features/mixed/components/AdfgvxSimulator'

export const Route = createFileRoute('/adfgvx')({
  head: () => ({ meta: [{ title: 'ADFGVX · Cryptographia' }] }),
  component: AdfgvxPage,
})

function AdfgvxPage() {
  return (
    <SimulatorPage id="adfgvx">
      <AdfgvxSimulator />
    </SimulatorPage>
  )
}
