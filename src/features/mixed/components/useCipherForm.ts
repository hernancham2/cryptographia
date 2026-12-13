import { useState } from 'react'
import type { Direction } from '@/lib/alphabet'

/** Sentido y mensaje; al cambiar de sentido, el resultado pasa a ser la entrada. */
export function useCipherForm(initial: string) {
  const [direction, setDirection] = useState<Direction>('encrypt')
  const [message, setMessage] = useState(initial)
  return {
    direction,
    encrypting: direction === 'encrypt',
    message,
    setMessage,
    change: (next: Direction, output: string) => {
      if (next === direction) return
      setMessage(output)
      setDirection(next)
    },
  }
}
