import { createFileRoute } from '@tanstack/react-router'
import { EnigmaInfo } from '@/features/rotor-machines/components/EnigmaInfo'

export const Route = createFileRoute('/enigma/info')({
  head: () => ({ meta: [{ title: 'Información · Enigma' }] }),
  component: EnigmaInfo,
})
