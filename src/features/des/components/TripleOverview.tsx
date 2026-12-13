import { ArrowDown } from 'lucide-react'
import { bitsToHex } from '@/features/des/engine/des'
import type { ChainedBlock, Operation } from '@/features/des/engine/des'

const verb = (op: Operation) => (op.mode === 'encrypt' ? 'Cifrar' : 'Descifrar')

const KEY_TABLE = [
  ['Opción', 'Claves', 'Tamaño nominal', 'Seguridad efectiva'],
  ['3 claves', 'K1, K2 y K3 independientes', '168 bits', 'unos 112 bits'],
  ['2 claves', 'K3 = K1', '112 bits', '80 bits o menos'],
  ['1 clave', 'K1 = K2 = K3', '56 bits', '56 bits (es DES)'],
]

function Value({ label, hex }: { label: string; hex: string }) {
  return (
    <p className="text-center text-xs text-muted-foreground">
      {label} <span className="font-mono text-sm font-bold text-foreground">{hex}</span>
    </p>
  )
}

export function TripleOverview({
  block,
  ops,
  onOpen,
}: {
  block: ChainedBlock
  ops: Operation[]
  onOpen: (index: number) => void
}) {
  const rows: { label: string; cell: (i: number) => string }[] = [
    { label: 'Entrada', cell: (i) => bitsToHex(block.steps[i].input) },
    {
      label: 'Orden de subclaves',
      cell: (i) => (ops[i].mode === 'encrypt' ? 'K(1) … K(16)' : 'K(16) … K(1)'),
    },
    {
      label: 'IP: L0 ‖ R0',
      cell: (i) => {
        const bits = block.steps[i].initial
        return `${bitsToHex(bits.slice(0, 32))} ${bitsToHex(bits.slice(32))}`
      },
    },
    {
      label: 'Subclave de la ronda 1',
      cell: (i) => bitsToHex(block.steps[i].rounds[0].subkey),
    },
    { label: 'R1', cell: (i) => bitsToHex(block.steps[i].rounds[0].newRight) },
    { label: 'R16 ‖ L16', cell: (i) => bitsToHex(block.steps[i].preOutput) },
    { label: 'Salida (tras FP)', cell: (i) => bitsToHex(block.steps[i].output) },
  ]

  return (
    <>
      <section className="space-y-2 rounded-lg border bg-card p-4">
        <h3 className="font-display text-base font-semibold">
          Tres operaciones DES por bloque
        </h3>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          3DES cifra con K1, descifra con K2 y cifra con K3 (48 rondas). Para descifrar se
          deshace en orden contrario. Pulsa una operación para ver sus rondas.
        </p>
        <Value label="Entrada" hex={bitsToHex(block.input)} />
        {ops.map((op, i) => (
          <div key={i} className="space-y-2">
            <ArrowDown className="mx-auto size-4 text-muted-foreground" />
            <button
              type="button"
              onClick={() => onOpen(i)}
              className="mx-auto block w-64 rounded-lg border bg-background p-2 text-center text-sm font-semibold hover:bg-accent"
            >
              {i + 1}. {verb(op)} con K{op.key + 1}
              <span className="block text-xs font-normal text-muted-foreground">
                Ronda 1: subclave {block.steps[i].rounds[0].keyIndex} de K{op.key + 1},{' '}
                {bitsToHex(block.steps[i].rounds[0].subkey)}
              </span>
            </button>
            <ArrowDown className="mx-auto size-4 text-muted-foreground" />
            <Value
              label={i === ops.length - 1 ? 'Salida' : 'Intermedio'}
              hex={bitsToHex(block.steps[i].output)}
            />
          </div>
        ))}
      </section>

      <section className="space-y-2 rounded-lg border bg-card p-4">
        <h3 className="font-display text-base font-semibold">Resumen del cálculo</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left font-mono text-xs">
            <thead className="font-sans">
              <tr>
                <th className="border px-2 py-1">Concepto</th>
                {ops.map((op, i) => (
                  <th key={i} className="border px-2 py-1">
                    Paso {i + 1}: {verb(op)} con K{op.key + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th className="border px-2 py-1 font-sans">{row.label}</th>
                  {ops.map((_, i) => (
                    <td key={i} className="border px-2 py-1">
                      {row.cell(i)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3 rounded-lg border bg-card p-4">
        <h3 className="font-display text-base font-semibold">Claves y seguridad</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <tbody>
              {KEY_TABLE.map((row, i) => (
                <tr key={row[0]} className={i === 0 ? 'font-semibold' : ''}>
                  {row.map((cell) => (
                    <td key={cell} className="border px-2 py-1">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="max-w-3xl list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>
            El paso intermedio descifra para ser compatible: con las tres claves iguales,
            los dos primeros se anulan y queda un DES simple.
          </li>
          <li>
            No se usan solo dos pasos porque el ataque «meet-in-the-middle» deja la
            seguridad de 2DES en unos 2^57 cálculos.
          </li>
          <li>
            El bloque de 64 bits permite el ataque Sweet32 tras unos 2^32 bloques con la
            misma clave. NIST limita su uso a 2^20 bloques y lo considera obsoleto.
          </li>
          <li>Para sistemas nuevos: AES-256-GCM o ChaCha20-Poly1305.</li>
        </ul>
      </section>
    </>
  )
}
