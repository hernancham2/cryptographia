import { createStore, useSelector } from '@tanstack/react-store'
import { useEffect } from 'react'

export type Theme = 'light' | 'dark'

export const themeStore = createStore<Theme>('light')

export const useTheme = () => useSelector(themeStore)

export const toggleTheme = () =>
  themeStore.setState((theme) => (theme === 'dark' ? 'light' : 'dark'))

/** Aplica el tema guardado y mantiene la clase `dark` sincronizada con el store. */
export function useThemeSync() {
  const theme = useTheme()
  useEffect(() => {
    try {
      const saved = localStorage.getItem('theme')
      if (saved === 'dark' || saved === 'light') themeStore.setState(() => saved)
      else if (matchMedia('(prefers-color-scheme: dark)').matches) {
        themeStore.setState(() => 'dark')
      }
    } catch {
      // sin acceso a localStorage: se queda el tema por defecto
    }
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // ignorar
    }
  }, [theme])
}
