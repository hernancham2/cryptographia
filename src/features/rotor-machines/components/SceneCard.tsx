import { useSelector } from '@tanstack/react-store'
import { Box, Eye, EyeOff, Layers, Maximize2, Minimize2, RotateCw } from 'lucide-react'
import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { patchUi, uiStore } from '@/features/rotor-machines/store'
import type { ModuleId } from '@/features/rotor-machines/store'
import { cn } from '@/lib/utils'

const MODULES: { value: ModuleId; label: string }[] = [
  { value: 'all', label: 'Máquina completa' },
  { value: 'keyboard', label: 'Teclado' },
  { value: 'lamps', label: 'Panel de lámparas' },
  { value: 'plugboard', label: 'Plugboard' },
  { value: 'rotors', label: 'Rotores' },
  { value: 'reflector', label: 'Reflector' },
]

const EnigmaScene = lazy(() =>
  import('@/features/rotor-machines/scene3d/EnigmaScene').then((m) => ({
    default: m.EnigmaScene,
  })),
)

function ToolButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string
  active?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            aria-label={label}
            aria-pressed={active}
            onClick={onClick}
            className={cn('bg-card/90 backdrop-blur', active && 'bg-accent')}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="left">{label}</TooltipContent>
    </Tooltip>
  )
}

const subscribeNever = () => () => {}

const resetView = async () => {
  const { sceneControl } = await import('@/features/rotor-machines/scene3d/EnigmaScene')
  sceneControl.reset()
}

export function SceneCard() {
  // `false` en el servidor y al hidratar; la escena 3D solo existe en el cliente.
  const mounted = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  )
  const [expanded, setExpanded] = useState(false)
  const interior = useSelector(uiStore, (s) => s.showInterior)
  const autoRotate = useSelector(uiStore, (s) => s.autoRotate)
  const focus = useSelector(uiStore, (s) => s.focus)

  useEffect(() => {
    if (!expanded) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setExpanded(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [expanded])

  return (
    <section
      className={cn(
        'blueprint relative min-h-[300px] overflow-hidden',
        expanded && 'fixed inset-3 z-50 min-h-0 rounded-lg border',
      )}
      aria-label="Vista 3D de la máquina Enigma"
    >
      {mounted && (
        <Suspense
          fallback={
            <div className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
              Cargando modelo 3D…
            </div>
          }
        >
          <EnigmaScene />
        </Suspense>
      )}
      <div className="absolute right-3 top-3 flex flex-col gap-2">
        <ToolButton label="Restablecer vista 3D" onClick={resetView}>
          <Box />
        </ToolButton>
        <ToolButton
          label={interior ? 'Ocultar interior' : 'Mostrar interior'}
          active={interior}
          onClick={() => patchUi({ showInterior: !interior })}
        >
          {interior ? <Eye /> : <EyeOff />}
        </ToolButton>
        <ToolButton
          label={expanded ? 'Salir de pantalla completa' : 'Pantalla completa'}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? <Minimize2 /> : <Maximize2 />}
        </ToolButton>
        <ToolButton
          label="Rotación automática"
          active={autoRotate}
          onClick={() => patchUi({ autoRotate: !autoRotate })}
        >
          <RotateCw />
        </ToolButton>
      </div>
      <div className="absolute left-3 top-3">
        <Select
          value={focus}
          items={MODULES}
          onValueChange={(v) => v && patchUi({ focus: v as ModuleId })}
        >
          <SelectTrigger
            size="sm"
            className="w-44 bg-card/90 backdrop-blur"
            aria-label="Módulo a visualizar"
          >
            <Layers className="size-4" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MODULES.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <span className="pointer-events-none absolute bottom-3 left-3 rounded border bg-card/80 px-2 py-1 text-xs text-muted-foreground">
        Arrastra para girar · rueda para acercar
      </span>
    </section>
  )
}
