import { ServiceList } from "@/components/ServiceList"

export function Servicios() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
      <h1 className="max-w-4xl font-heading text-5xl font-semibold leading-[1.02] tracking-tighter sm:text-7xl">Servicios</h1>
      <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
        Elige el servicio y luego el barbero y la hora. Los precios están en pesos chilenos.
      </p>
      <section className="mt-12" aria-label="Servicios disponibles">
        <ServiceList />
      </section>
    </main>
  )
}
