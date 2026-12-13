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

```
src/
  routes/              Una ruta por página. Solo conectan la URL con su funcionalidad.
  features/            Todo lo propio de cada método, junto.
    rotor-machines/    Enigma y Typex: engine/, components/, scene3d/, store.ts
    des/               DES y Triple DES: engine/, components/
    lorenz/            Lorenz SZ40/42: engine/, components/
    monoalphabetic/    Atbash, César, Afín, Francmasón, Bacon y Chaucer
    polyalphabetic/    Vigenère, Vernam y Alberti
    polygraphic/       Hill, Polibio y Playfair
    transposition/     Escítala, columnares, ruta, interrumpida y Rail Fence
    mixed/             Rossignol, ADFGVX, VIC, bífido, trífido y Four-Square
    home/              Secciones de la portada
  catalog/             methods.ts (índice de métodos) y simulators.ts (los disponibles)
  components/
    ui/                shadcn/ui (generado con la CLI)
    layout/            Marco y cabecera comunes de los simuladores
    workbench/         Piezas de los simuladores de texto (panel, pasos, frecuencias)
  lib/                 Utilidades compartidas (tema, clases)
```

- `engine/` es lógica pura, sin React, con sus pruebas al lado.
- Una funcionalidad no importa de otra. Lo que compartan va a `components/` o `lib/`
  (lo comprueba `src/catalog/catalog.test.ts`).
- Dentro de una carpeta se importa con `./`; hacia fuera, con `@/`.
- `/enigma/` en la raíz es un repo de referencia opcional (ignorado por git, lint y formato).

## Añadir un método

1. Crea `src/features/<metodo>/engine/` con la lógica y sus pruebas.
2. Crea `src/features/<metodo>/components/` con la interfaz.
3. Añade su entrada en `src/catalog/simulators.ts`, con su familia (`group`); de ahí salen
   la portada, la navegación y la cabecera.
4. Crea `src/routes/<metodo>.tsx` usando `SimulatorPage`, y ejecuta `bun run generate-routes`.
5. En `src/catalog/methods.ts`, pon `to: '/<metodo>'` en el método.
6. Ejecuta `bun run test`, `bun run typecheck` y `bun run lint`.

## Notas del modelo

- La configuración se guarda de izquierda a derecha (como en la máquina); el rotor rápido es el último.
- `trace.steps` describe cada paso en el marco fijo de la máquina; la escena 3D y el esquema 2D se dibujan a
  partir de esa misma traza.
- La rueda de entrada se modela como identidad (como en la Enigma militar).
