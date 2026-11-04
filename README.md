# Cryptographia

Colección interactiva de métodos de cifrado, explicados de forma visual e histórica. Todo corre en el cliente.
Primer módulo: **simulador de la máquina Enigma** (M3 y M4) con modelo 3D translúcido, recorrido de la señal
paso a paso y vista aislada de cada módulo (teclado, lámparas, plugboard, rotores, reflector).

## Stack

TanStack Start (Router) · React 19 · Tailwind 4 · shadcn/ui (Base UI) · TanStack Form + Store ·
three.js / react-three-fiber / drei · oxlint + oxfmt · Vitest

## Comandos

```bash
bun install
bun run dev          # http://localhost:3000
bun run test         # vitest
bun run lint         # oxlint
bun run fmt          # oxfmt
bun run typecheck
bun run build
```

## Estructura

- `src/lib/enigma/` — motor puro (rotores, reflectores, plugboard, doble paso, traza de cada letra) y stores.
  Sin dependencias de React salvo `store.ts`. Verificado con vectores conocidos (`AAAAA → BDZGO`).
- `src/components/enigma3d/` — escena 3D: `layout.ts` (geometría y camino de la señal), `parts.tsx`
  (carcasa, teclado, lámparas, plugboard, rotores, reflector), `SignalPath.tsx`.
- `src/components/enigma/` — paneles de la interfaz (configuración con selector de plugboard, vista 3D por
  módulos, paso a paso con el recorrido de cada letra, mensaje y texto cifrado).
- `src/routes/` — `/` (hub de métodos), `/enigma` (simulador), `/enigma/info` (historia y curiosidades).
- `enigma/` — repo de referencia clonado (ignorado por git, tsconfig y oxlint).

## Notas del modelo

- La configuración se guarda de izquierda a derecha (como en la máquina); el rotor rápido es el último.
- `trace.steps` describe cada paso en el marco fijo de la máquina; la escena 3D y el esquema 2D se dibujan a
  partir de esa misma traza.
- La rueda de entrada se modela como identidad (como en la Enigma militar).
