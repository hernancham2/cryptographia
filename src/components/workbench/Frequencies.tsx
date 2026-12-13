import { Panel } from './Workbench'

/** Frecuencias aproximadas de las letras en español, en %. */
const SPANISH: Record<string, number> = Object.fromEntries(
  'A12.5 B1.4 C4.7 D5.9 E13.7 F0.7 G1 H0.7 I6.3 J0.4 K0 L5 M3.2 N6.7 Ñ0.3 O8.7 P2.5 Q0.9 R6.9 S8 T4.6 U3.9 V0.9 W0 X0.2 Y0.9 Z0.5'
    .split(' ')
    .map((pair) => [pair[0], Number(pair.slice(1))]),
)

export function Frequencies({ text, alphabet }: { text: string; alphabet: string }) {
  const letters = Array.from(text).filter((c) => alphabet.includes(c))
  const share = (letter: string) =>
    letters.length
      ? (100 * letters.filter((c) => c === letter).length) / letters.length
      : 0
  const top = Math.max(14, ...Array.from(alphabet, share))
  return (
    <Panel title="Análisis de frecuencias del texto cifrado">
      <div className="flex h-44 items-end gap-0.5">
        {Array.from(alphabet, (letter) => (
          <div
            key={letter}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
            title={`${letter}: ${share(letter).toFixed(1)} % (español: ${SPANISH[letter]} %)`}
          >
            <div className="flex w-full flex-1 items-end justify-center gap-px">
              <div
                className="w-1/2 bg-primary"
                style={{ height: `${(100 * share(letter)) / top}%` }}
              />
              <div
                className="w-1/2 bg-brass/50"
                style={{ height: `${(100 * SPANISH[letter]) / top}%` }}
              />
            </div>
            <span className="font-mono text-[10px]">{letter}</span>
          </div>
        ))}
      </div>
      <p className="max-w-3xl text-xs text-muted-foreground">
        Azul: tu texto cifrado. Dorado: español corriente. La sustitución cambia las
        letras pero no cuántas veces aparecen, y con textos largos los picos delatan la
        clave.
      </p>
    </Panel>
  )
}
