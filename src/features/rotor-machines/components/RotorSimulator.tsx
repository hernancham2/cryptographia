import { useState } from 'react'
import { ensureMachine } from '@/features/rotor-machines/store'
import { ConfigPanel } from './ConfigPanel'
import { CipherPanel, MessagePanel } from './MessagePanels'
import { SceneCard } from './SceneCard'
import { StepPlayer } from './StepPlayer'

/** Disposición común del simulador de máquinas de rotores (Enigma y Typex). */
export function RotorSimulator({ machine }: { machine: 'enigma' | 'typex' }) {
  // Debe ocurrir antes de que ConfigPanel lea el store para sus valores iniciales.
  useState(() => ensureMachine(machine))
  return (
    <main className="grid min-h-0 flex-1 lg:grid-cols-[300px_minmax(0,1fr)_310px] lg:grid-rows-[minmax(0,1fr)_auto]">
      <div className="flex min-h-0 flex-col lg:row-span-2">
        <ConfigPanel />
      </div>
      <SceneCard />
      <div className="flex min-h-0 min-w-0 flex-col border-l bg-card lg:row-span-2">
        <MessagePanel />
        <CipherPanel />
      </div>
      <div className="min-w-0">
        <StepPlayer />
      </div>
    </main>
  )
}
