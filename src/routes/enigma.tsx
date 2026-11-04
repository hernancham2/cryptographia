import { createFileRoute, Outlet, useMatchRoute } from '@tanstack/react-router'
import { AppHeader } from '@/components/enigma/AppHeader'
import { Simulator } from '@/components/enigma/Simulator'

export const Route = createFileRoute('/enigma')({
  head: () => ({ meta: [{ title: 'Enigma · Cryptographia' }] }),
  component: EnigmaLayout,
})

function EnigmaLayout() {
  const matchRoute = useMatchRoute()
  const isRoot = Boolean(matchRoute({ to: '/enigma', fuzzy: false }))
  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden">
      <AppHeader />
      {isRoot ? <Simulator machine="enigma" /> : <Outlet />}
    </div>
  )
}
