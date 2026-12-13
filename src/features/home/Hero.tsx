import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { ALL_METHODS, AVAILABLE_COUNT } from '@/catalog/methods'
import { Button } from '@/components/ui/button'
import { CipherDisc } from './CipherDisc'

export function Hero() {
  return (
    <section className="cover relative overflow-hidden border-b">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
        <div className="space-y-7">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
            <span className="h-px w-10 bg-brass" />
            Archivo de criptología
          </p>
          <h1 className="font-display text-5xl font-semibold leading-[1.02] sm:text-6xl lg:text-7xl">
            Aprende criptografía <span className="italic text-brass">viéndola</span>{' '}
            funcionar
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            De la escítala espartana a la Enigma: una colección de métodos de cifrado
            explicados paso a paso, con su historia y sus curiosidades. Todo se ejecuta en
            tu navegador.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" render={<Link to="/enigma" />}>
              Abrir la Enigma <ArrowRight />
            </Button>
            <Button size="lg" variant="outline" render={<Link to="/typex" />}>
              Probar el Typex
            </Button>
            <Button size="lg" variant="ghost" render={<a href="#indice" />}>
              Ver el índice
            </Button>
          </div>
          <dl className="grid max-w-md grid-cols-3 gap-4 border-t pt-5">
            {[
              [String(ALL_METHODS.length), 'métodos en el índice'],
              [String(AVAILABLE_COUNT), 'simuladores listos'],
              ['3D', 'con el circuito a la vista'],
            ].map(([n, label]) => (
              <div key={label}>
                <dt className="font-display text-3xl font-semibold">{n}</dt>
                <dd className="text-xs leading-snug text-muted-foreground">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div
            className="absolute -inset-6 rounded-full bg-brass/10 blur-3xl"
            aria-hidden
          />
          <CipherDisc className="relative w-full text-primary drop-shadow-[0_18px_30px_rgba(20,30,50,0.28)]" />
          <div
            className="absolute -right-2 top-4 -rotate-12 rounded-sm border-2 border-stamp px-3 py-1 font-display text-sm font-bold uppercase tracking-[0.3em] text-stamp opacity-85"
            aria-hidden
          >
            Secreto
          </div>
        </div>
      </div>
    </section>
  )
}
