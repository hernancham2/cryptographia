import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toggleTheme, useTheme } from '@/lib/theme'

export function ThemeToggle() {
  const theme = useTheme()
  return (
    <Button variant="ghost" size="icon" aria-label="Cambiar tema" onClick={toggleTheme}>
      {theme === 'dark' ? <Sun /> : <Moon />}
    </Button>
  )
}
