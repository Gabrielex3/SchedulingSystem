import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { PostList } from "@/pages/public/Blog"
import { ServiceList } from "@/components/ServiceList"

export function Home() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
      <section aria-labelledby="home-title">
        <div className="pole h-1.5 w-24 rounded-full" aria-hidden="true" />
        <h1 id="home-title" className="mt-8 max-w-5xl font-heading text-5xl font-semibold leading-[1.02] tracking-tighter sm:text-7xl lg:text-8xl">
          Un corte bien hecho, a la hora que elijas.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
          Barbería en Providencia, Santiago. Reserva en línea con tu barbero de confianza.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/reservar"><Button className="h-12 px-7">Reservar hora</Button></Link>
          <Link to="/servicios"><Button variant="outline" className="h-12 px-7">Ver servicios</Button></Link>
        </div>
      </section>

      <section className="mt-24" aria-labelledby="home-services">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 id="home-services" className="font-heading text-3xl font-medium tracking-tight">Servicios</h2>
          <Link to="/servicios" className="text-sm font-medium text-muted-foreground hover:text-foreground">Ver todos</Link>
        </div>
        <ServiceList limit={3} />
      </section>

      <section className="mt-24" aria-labelledby="home-blog">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 id="home-blog" className="font-heading text-3xl font-medium tracking-tight">Del blog</h2>
          <Link to="/blog" className="text-sm font-medium text-muted-foreground hover:text-foreground">Ver todos</Link>
        </div>
        <PostList limit={3} />
      </section>

      <section className="mt-24 grid gap-8 border-t border-border pt-6 sm:grid-cols-2" aria-label="Información de Casa Norte">
        <div>
          <h2 className="font-heading text-3xl font-medium tracking-tight">Dónde estamos</h2>
          <p className="mt-3 text-sm text-muted-foreground">Providencia, Santiago</p>
        </div>
        <div>
          <h2 className="font-heading text-3xl font-medium tracking-tight">Horario</h2>
          <p className="mt-3 text-sm text-muted-foreground">Lunes a sábado, de 9:00 a 18:30</p>
        </div>
      </section>
    </main>
  )
}
