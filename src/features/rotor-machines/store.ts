import { createStore, useSelector } from '@tanstack/react-store'
import { useMemo } from 'react'
import { MODELS } from '@/features/rotor-machines/engine/data'
import type { ModelId } from '@/features/rotor-machines/engine/data'
import {
  defaultConfig,
  encryptTrace,
  groupBlocks,
  normalizeText,
} from '@/features/rotor-machines/engine/machine'
import type { EnigmaConfig, LetterTrace } from '@/features/rotor-machines/engine/machine'

export const DEFAULT_MESSAGE =
  'HOLA MUNDO, ESTA ES UNA PRUEBA DEL SIMULADOR DE ENIGMA. LA MAQUINA CIFRA CADA LETRA UTILIZANDO UN SISTEMA DE ROTORES, REFLECTOR Y PLUGBOARD. DISFRUTA LA EXPERIENCIA!'

export const MAX_MESSAGE = 5000

const ENIGMA_DEMO: EnigmaConfig = {
  model: 'M3',
  rotors: ['I', 'II', 'III'],
  positions: [0, 0, 0],
  rings: [0, 0, 0],
  reflector: 'B',
  plugboard: [
    ['A', 'Z'],
    ['B', 'Y'],
    ['C', 'X'],
    ['D', 'W'],
    ['E', 'V'],
    ['F', 'U'],
    ['G', 'T'],
    ['H', 'S'],
    ['I', 'R'],
    ['J', 'Q'],
  ],
}

export const configStore = createStore<EnigmaConfig>(ENIGMA_DEMO)

export const messageStore = createStore<string>(DEFAULT_MESSAGE)

/** Módulo de la máquina que se muestra de forma aislada en la vista 3D. */
export type ModuleId = 'all' | 'keyboard' | 'lamps' | 'plugboard' | 'rotors' | 'reflector'

export interface UiState {
  focus: ModuleId
  /** Letra del mensaje que se está visualizando. */
  cursor: number
  /** Paso fraccional de la animación; `null` muestra el recorrido completo. */
  phase: number | null
  playing: boolean
  speed: number
  autoAdvance: boolean
  showPath: boolean
  showInterior: boolean
  stepAnimation: boolean
  autoRotate: boolean
}

export const uiStore = createStore<UiState>({
  focus: 'all',
  cursor: 0,
  phase: null,
  playing: false,
  speed: 1,
  autoAdvance: false,
  showPath: true,
  showInterior: true,
  stepAnimation: true,
  autoRotate: false,
})

export const patchUi = (patch: Partial<UiState>) =>
  uiStore.setState((s) => ({ ...s, ...patch }))

export interface EnigmaResult {
  config: EnigmaConfig
  plain: string
  traces: LetterTrace[]
  cipher: string
  cipherBlocks: string
}

let lastKey: { config: EnigmaConfig; message: string } | null = null
let lastResult: EnigmaResult | null = null

export function computeResult(config: EnigmaConfig, message: string): EnigmaResult {
  if (lastKey && lastResult && lastKey.config === config && lastKey.message === message) {
    return lastResult
  }
  const plain = normalizeText(message)
  const traces = encryptTrace(config, plain)
  const cipher = traces.map((t) => t.output).join('')
  lastKey = { config, message }
  lastResult = { config, plain, traces, cipher, cipherBlocks: groupBlocks(cipher) }
  return lastResult
}

export function useResult(): EnigmaResult {
  const config = useSelector(configStore)
  const message = useSelector(messageStore)
  return useMemo(() => computeResult(config, message), [config, message])
}

/** Pasos de la animación: 2n + 5 con plugboard, 2n + 3 sin él (Typex). */
export const stepsFor = (rotorCount: number, plugboard = true) =>
  rotorCount * 2 + (plugboard ? 5 : 3)

export const stepsOf = (config: EnigmaConfig) =>
  stepsFor(config.rotors.length, MODELS[config.model].plugboard)

/** Deja el simulador listo para la máquina pedida si venía configurado para otra familia. */
export function ensureMachine(family: 'enigma' | 'typex') {
  if (MODELS[configStore.state.model].family === family) return
  const next = family === 'typex' ? defaultConfig('TYPEX' satisfies ModelId) : ENIGMA_DEMO
  configStore.setState(() => ({
    ...next,
    rotors: [...next.rotors],
    positions: [...next.positions],
    rings: [...next.rings],
    plugboard: next.plugboard.map(([a, b]) => [a, b]),
    reflectorPairs: next.reflectorPairs?.map(([a, b]) => [a, b]),
  }))
  uiStore.setState((u) => ({
    ...u,
    cursor: 0,
    phase: null,
    playing: false,
    focus: 'all',
  }))
}

export function jumpToLetter(cursor: number, max: number) {
  patchUi({ cursor: Math.max(0, Math.min(max - 1, cursor)), phase: null, playing: false })
}
