import { createFileRoute } from '@tanstack/react-router'
import { SimulatorPage } from '@/components/layout/SimulatorPage'
import { VigenereSimulator } from '@/features/polyalphabetic/components/VigenereSimulator'

export const Route = createFileRoute('/vigenere')({
  head: () => ({ meta: [{ title: 'Vigenère · Cryptographia' }] }),
  component: VigenerePage,
})

function VigenerePage() {
  return (
    <SimulatorPage id="vigenere">
      <VigenereSimulator />
    </SimulatorPage>
  )
}
