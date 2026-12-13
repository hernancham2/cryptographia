import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { FourSquareSimulator } from '@/features/mixed/components/FourSquareSimulator'

export const Route = createFileRoute('/cuatro-cuadrados')({
  head: () => ({ meta: [{ title: 'Four-Square · Cryptographia' }] }),
  component: CuatroCuadradosPage,
})

function CuatroCuadradosPage() {
  return (
    <SimulatorPage id="foursquare">
      <FourSquareSimulator />
    </SimulatorPage>
  )
}
