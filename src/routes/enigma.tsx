import { createFileRoute, Outlet, useMatchRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { RotorSimulator } from '@/features/rotor-machines/components/RotorSimulator'

export const Route = createFileRoute('/enigma')({
  head: () => ({ meta: [{ title: 'Enigma · Cryptographia' }] }),
  component: EnigmaLayout,
})

function EnigmaLayout() {
  const matchRoute = useMatchRoute()
  const isRoot = Boolean(matchRoute({ to: '/enigma', fuzzy: false }))
  return (
    <SimulatorPage id="enigma">
      {isRoot ? <RotorSimulator machine="enigma" /> : <Outlet />}
    </SimulatorPage>
  )
}
