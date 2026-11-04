import { createFileRoute } from '@tanstack/react-router'
import { AppHeader } from '@/components/enigma/AppHeader'
import { Simulator } from '@/components/enigma/Simulator'

export const Route = createFileRoute('/typex')({
  head: () => ({ meta: [{ title: 'Typex · Cryptographia' }] }),
  component: TypexPage,
})

function TypexPage() {
  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden">
      <AppHeader machine="typex" />
      <Simulator machine="typex" />
    </div>
  )
}
