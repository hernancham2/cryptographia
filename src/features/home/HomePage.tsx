import { Hero } from './Hero'
import { MethodIndex } from './MethodIndex'
import { SimulatorCards } from './SimulatorCards'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'
import { Ticker } from './Ticker'

export function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <Hero />
      <Ticker />
      <SimulatorCards />
      <MethodIndex />
      <SiteFooter />
    </div>
  )
}
