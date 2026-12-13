import { indexLetter } from './machine'
import type { SignalStep } from './machine'

export interface StepInfo {
  title: string
  description: string
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1)
const fixedNote = (label: string) =>
  label.startsWith('Estator') ? ' Es fijo: nunca gira.' : ''

/** Texto didáctico (en español) para cada paso del recorrido de la señal. */
export function describeStep(step: SignalStep): StepInfo {
  const a = indexLetter(step.from)
  const b = indexLetter(step.to)
  switch (step.kind) {
    case 'keyboard':
      return { title: 'Teclado', description: `Se presiona la tecla ${a}.` }
    case 'plugboard-in':
      return {
        title: 'Plugboard (entrada)',
        description: step.directed
          ? a === b
            ? `Sin cable en ${a}: la señal pasa sin cambios.`
            : `El cable lleva la señal de ${a} a ${b} (un solo sentido).`
          : a === b
            ? `Sin cable en ${a}: la señal pasa sin cambios.`
            : `La señal se intercambia: ${a} ↔ ${b}.`,
      }
    case 'rotor-in':
      return {
        title: step.label,
        description: `La señal atraviesa el ${lowerFirst(step.label)} (${a} → ${b}).${fixedNote(step.label)}`,
      }
    case 'reflector':
      return {
        title: step.label,
        description: `La señal se refleja y vuelve por otro camino (${a} → ${b}).`,
      }
    case 'rotor-out':
      return {
        title: `${step.label} (regreso)`,
        description: `Regresa por el ${lowerFirst(step.label)} en sentido inverso (${a} → ${b}).`,
      }
    case 'plugboard-out':
      return {
        title: 'Plugboard (salida)',
        description: step.directed
          ? a === b
            ? `Sin cable en ${a}: sale sin cambios.`
            : `Vuelve por el mismo cable al revés: ${a} → ${b}.`
          : a === b
            ? `Sin cable en ${a}: sale sin cambios.`
            : `Se intercambia de nuevo: ${a} ↔ ${b}.`,
      }
    case 'lamp':
      return step.label === 'Lámpara'
        ? {
            title: 'Lámpara',
            description: `Se enciende la lámpara ${b}: esa es la letra cifrada.`,
          }
        : {
            title: step.label,
            description: `Se imprime la letra ${b}: esa es la letra cifrada.`,
          }
  }
}

export const STAGE_SHORT: Record<SignalStep['kind'], string> = {
  keyboard: 'Teclado',
  'plugboard-in': 'Plugboard',
  'rotor-in': 'Rotor',
  reflector: 'Reflector',
  'rotor-out': 'Regreso',
  'plugboard-out': 'Plugboard',
  lamp: 'Lámpara',
}
