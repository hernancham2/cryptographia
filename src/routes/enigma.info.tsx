import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/enigma/info')({
  head: () => ({ meta: [{ title: 'Información · Enigma' }] }),
  component: Info,
})

const TIMELINE = [
  [
    '1918',
    'Arthur Scherbius patenta una máquina de cifrado de rotores que bautizará "Enigma".',
  ],
  [
    '1926–1930',
    'El ejército y la marina alemanes adoptan versiones militares; se añade el plugboard (Steckerbrett).',
  ],
  [
    '1932',
    'Marian Rejewski, del Biuro Szyfrów polaco, rompe el cableado de la Enigma usando teoría de permutaciones.',
  ],
  [
    '1939',
    'Polonia entrega a Francia y Gran Bretaña sus réplicas y métodos, poco antes de la invasión.',
  ],
  [
    '1940',
    'En Bletchley Park, Alan Turing y Gordon Welchman perfeccionan la "bombe" para buscar las claves diarias.',
  ],
  [
    '1942',
    'La Kriegsmarine introduce la Enigma M4 con cuatro rotores; el cambio deja a los aliados a ciegas durante meses.',
  ],
]

const FACTS = [
  {
    title: 'Ninguna letra se cifra como sí misma',
    text: 'El reflector hace que la corriente vuelva por un camino distinto, de modo que A nunca se convierte en A. Parece una virtud, pero fue una debilidad enorme: los criptoanalistas podían descartar muchísimas hipótesis.',
  },
  {
    title: 'Cifrar y descifrar es la misma operación',
    text: 'Gracias al reflector, la máquina es recíproca: con la misma configuración, escribir el texto cifrado devuelve el mensaje original. Puedes comprobarlo en el simulador.',
  },
  {
    title: 'El doble paso',
    text: 'Por el diseño mecánico de las muescas, el rotor central avanza dos veces seguidas en cierto momento. Es una anomalía real que el simulador reproduce.',
  },
  {
    title: 'Un espacio de claves gigantesco',
    text: 'Con 3 rotores elegidos entre 5, posiciones, anillos y 10 cables en el plugboard hay unos 1,59 × 10²⁰ configuraciones posibles. Aun así, los errores de uso y los textos previsibles ("cribs") la hicieron vulnerable.',
  },
]

function Info() {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-10 px-5 py-10">
      <header className="space-y-2">
        <h1 className="font-display text-4xl font-semibold">La máquina Enigma</h1>
        <p className="text-muted-foreground">
          Una máquina electromecánica de rotores que cifraba cada letra con una
          sustitución distinta. Su circuito combina cuatro piezas: plugboard, rotores,
          reflector y lámparas.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold">Cómo funciona</h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed">
          <li>
            Al pulsar una tecla, primero giran los rotores (el derecho siempre; los demás
            según sus muescas).
          </li>
          <li>
            La corriente pasa por el plugboard, que intercambia pares de letras con
            cables.
          </li>
          <li>
            Atraviesa los rotores de derecha a izquierda; cada uno es una permutación
            desplazada por su posición y su anillo.
          </li>
          <li>
            El reflector la devuelve por un camino distinto, ahora de izquierda a derecha.
          </li>
          <li>
            De nuevo el plugboard, y finalmente se ilumina la lámpara de la letra cifrada.
          </li>
        </ol>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold">Cronología</h2>
        <ul className="divide-y rounded-lg border bg-card">
          {TIMELINE.map(([year, text]) => (
            <li key={year} className="flex gap-4 p-3 text-sm">
              <span className="w-24 shrink-0 font-mono font-semibold">{year}</span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold">Datos curiosos</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {FACTS.map((f) => (
            <article key={f.title} className="rounded-lg border bg-card p-4">
              <h3 className="mb-1 font-semibold">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
