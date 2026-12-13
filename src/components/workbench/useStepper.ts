import { useEffect, useState } from 'react'

const STEP_MS = 900

/** Cursor sobre las letras del mensaje, con reproducción automática. */
export function useStepper(length: number) {
  const [cursor, setCursor] = useState(0)
  const [playing, setPlaying] = useState(false)
  const current = Math.min(cursor, Math.max(0, length - 1))
  const atEnd = current >= length - 1

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      setCursor(current + 1)
      if (current + 2 >= length) setPlaying(false)
    }, STEP_MS)
    return () => clearTimeout(timer)
  }, [playing, current, length])

  const select = (index: number) => {
    setCursor(index)
    setPlaying(false)
  }

  return {
    current,
    atEnd,
    playing,
    select,
    rewind: () => select(0),
    toggle: () => {
      if (!playing && atEnd) setCursor(0)
      setPlaying(!playing && length > 1)
    },
  }
}

export type Stepper = ReturnType<typeof useStepper>
