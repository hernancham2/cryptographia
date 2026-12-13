import { useState } from 'react'
import { bitsToHex, selectKey } from '@/features/des/engine/des'
import type {
  BlockTrace,
  ChainedBlock,
  Mode,
  Round,
  Subkey,
} from '@/features/des/engine/des'
import { cn } from '@/lib/utils'
import { BitStrip } from './BitStrip'
import { SBoxTable } from './SBoxTable'

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="space-y-3 rounded-lg border bg-card p-4">
    <h3 className="font-display text-base font-semibold">{title}</h3>
    {children}
  </section>
)

const Note = ({ children }: { children: React.ReactNode }) => (
  <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">{children}</p>
)

export function KeyStage({
  keyBytes,
  subkeys,
}: {
  keyBytes: Uint8Array
  subkeys: Subkey[]
}) {
  const { bits, selected, c0, d0 } = selectKey(keyBytes)
  const parity = bits.map((_, i) => (i % 8 === 7 ? 1 : 0))
  return (
    <>
      <Card title="PC-1: de 64 a 56 bits">
        <Note>
          El último bit de cada byte (resaltado) es de paridad y se descarta. PC-1
          reordena los 56 restantes y los parte en dos registros de 28: C0 y D0.
        </Note>
        <BitStrip
          label="Clave K"
          hint={bitsToHex(bits)}
          bits={bits}
          group={8}
          marks={parity}
        />
        <BitStrip label="K+ (tras PC-1)" bits={selected} group={7} />
        <BitStrip label="C0" bits={c0} group={7} />
        <BitStrip label="D0" bits={d0} group={7} />
      </Card>

      <Card title="Las 16 subclaves">
        <Note>
          En cada ronda C y D rotan a la izquierda 1 o 2 posiciones y PC-2 elige 48 de sus
          56 bits.
        </Note>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left font-mono text-xs">
            <thead>
              <tr className="font-sans">
                {['n', 'Rot.', 'Cn (28 bits)', 'Dn (28 bits)', 'Kn (hex)'].map((h) => (
                  <th key={h} className="border px-2 py-1">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {subkeys.map((s, i) => (
                <tr key={i}>
                  <td className="border px-2">{i + 1}</td>
                  <td className="border px-2">{s.shift}</td>
                  <td className="border px-2">{s.c.join('')}</td>
                  <td className="border px-2">{s.d.join('')}</td>
                  <td className="border px-2 font-bold">{bitsToHex(s.k)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}

interface EdgeProps {
  trace: BlockTrace
  /** Encadenamiento CBC; solo en la primera y la última operación del bloque. */
  chain?: ChainedBlock
  /** Sentido del mensaje completo. */
  mode: Mode
}

export function InitialStage({ trace, chain, mode }: EdgeProps) {
  return (
    <>
      {chain?.previous && mode === 'encrypt' && (
        <Card title="Encadenamiento CBC">
          <Note>
            Antes de entrar a DES, el bloque de texto claro se combina con XOR con el
            bloque cifrado anterior (o con el IV, en el primero).
          </Note>
          <BitStrip
            label="Texto claro"
            hint={bitsToHex(chain.data)}
            bits={chain.data}
            group={8}
          />
          <BitStrip
            label="Anterior o IV"
            hint={bitsToHex(chain.previous)}
            bits={chain.previous}
            group={8}
          />
          <BitStrip
            label="Entrada a DES"
            hint={bitsToHex(chain.input)}
            bits={chain.input}
            group={8}
            marks={chain.previous}
          />
        </Card>
      )}
      <Card title="Permutación inicial (IP)">
        <Note>
          Los 64 bits del bloque se reordenan según una tabla fija y se parten en dos
          mitades de 32: L0 y R0. No aporta seguridad; viene del hardware de los años
          setenta.
        </Note>
        <BitStrip
          label="Bloque"
          hint={bitsToHex(trace.input)}
          bits={trace.input}
          group={8}
        />
        <BitStrip
          label="Tras IP"
          hint={bitsToHex(trace.initial)}
          bits={trace.initial}
          group={8}
        />
        <BitStrip
          label="L0"
          hint={bitsToHex(trace.initial.slice(0, 32))}
          bits={trace.initial.slice(0, 32)}
        />
        <BitStrip
          label="R0"
          hint={bitsToHex(trace.initial.slice(32))}
          bits={trace.initial.slice(32)}
        />
      </Card>
    </>
  )
}

export function FinalStage({ trace, chain, mode }: EdgeProps) {
  return (
    <>
      <Card title="Intercambio y permutación final (FP)">
        <Note>
          Tras la ronda 16 las mitades se intercambian (R16 delante de L16) y se aplica la
          permutación inversa de IP. El resultado es el bloque de salida.
        </Note>
        <BitStrip label="R16 ‖ L16" bits={trace.preOutput} group={8} />
        <BitStrip
          label="Salida"
          hint={bitsToHex(trace.output)}
          bits={trace.output}
          group={8}
        />
      </Card>
      {chain?.previous && mode === 'decrypt' && (
        <Card title="Encadenamiento CBC">
          <Note>
            La salida de DES se combina con XOR con el bloque cifrado anterior (o con el
            IV, en el primero) para recuperar el texto claro.
          </Note>
          <BitStrip
            label="Anterior o IV"
            hint={bitsToHex(chain.previous)}
            bits={chain.previous}
            group={8}
          />
          <BitStrip
            label="Texto claro"
            hint={bitsToHex(chain.result)}
            bits={chain.result}
            group={8}
            marks={chain.previous}
          />
        </Card>
      )}
    </>
  )
}

export function RoundStage({
  round,
  subkey,
  mode,
}: {
  round: Round
  subkey: Subkey
  mode: Mode
}) {
  const [box, setBox] = useState(0)
  const { n, keyIndex } = round
  return (
    <>
      <Card title={`Subclave K${keyIndex}`}>
        <Note>
          La clave se divide en dos registros de 28 bits, C y D, que giran{' '}
          {subkey.shift === 1 ? 'una posición' : 'dos posiciones'} para formar K{keyIndex}
          ; después se eligen 48 de sus 56 bits (PC-2).
          {mode === 'decrypt' &&
            ' Al descifrar, las subclaves se usan en orden inverso: esa es la única diferencia.'}
        </Note>
        <BitStrip label={`C${keyIndex}`} bits={subkey.c} group={7} />
        <BitStrip label={`D${keyIndex}`} bits={subkey.d} group={7} />
        <BitStrip
          label={`K${keyIndex}`}
          hint={bitsToHex(subkey.k)}
          bits={subkey.k}
          group={6}
        />
      </Card>

      <Card title="1 · Expansión y mezcla con la subclave">
        <Note>
          La mitad derecha se expande de 32 a 48 bits repitiendo algunos, y se combina con
          la subclave mediante XOR. Los bits resaltados son los que la subclave invierte.
        </Note>
        <BitStrip label={`R${n - 1}`} bits={round.right} />
        <BitStrip label={`E(R${n - 1})`} bits={round.expanded} group={6} />
        <BitStrip label={`K${keyIndex}`} bits={round.subkey} group={6} />
        <BitStrip
          label={`E(R${n - 1}) ⊕ K${keyIndex}`}
          bits={round.mixed}
          group={6}
          marks={round.subkey}
        />
      </Card>

      <Card title="2 · Cajas S">
        <Note>
          Ocho tablas convierten cada grupo de 6 bits en 4. Son la única parte no lineal
          de DES, y de ellas depende su seguridad. Elige una caja para ver su tabla.
        </Note>
        <div className="grid grid-cols-4 gap-2 xl:grid-cols-8">
          {round.sboxes.map((s, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={box === i}
              onClick={() => setBox(i)}
              className={cn(
                'rounded-md border bg-background/60 p-2 text-center font-mono text-xs hover:bg-accent/60',
                box === i && 'border-primary bg-accent ring-1 ring-primary/50',
              )}
            >
              <span className="block font-sans font-semibold">S{i + 1}</span>
              <span className="block">{s.input.join('')}</span>
              <span className="block font-bold">{s.output.join('')}</span>
            </button>
          ))}
        </div>
        <SBoxTable box={box} step={round.sboxes[box]} />
      </Card>

      <Card title="3 · Permutación P y XOR con la mitad izquierda">
        <Note>
          La salida de las cajas se reordena y se combina con la mitad izquierda. La
          derecha anterior pasa intacta a la izquierda: es la estructura de Feistel. Los
          bits resaltados son los que cambian respecto a L{n - 1}.
        </Note>
        <BitStrip label="Salida de las cajas" bits={round.substituted} />
        <BitStrip label="Tras P" bits={round.permuted} />
        <BitStrip label={`L${n - 1}`} bits={round.left} />
        <BitStrip
          label={`R${n} = L${n - 1} ⊕ P`}
          hint={bitsToHex(round.newRight)}
          bits={round.newRight}
          marks={round.permuted}
        />
        <BitStrip
          label={`L${n} = R${n - 1}`}
          hint={bitsToHex(round.newLeft)}
          bits={round.newLeft}
        />
      </Card>
    </>
  )
}
