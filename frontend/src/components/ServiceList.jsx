import { Link } from "react-router-dom"
import { services, formatCLP } from "@/data/mockData"
import { Button } from "@/components/ui/button"

export function ServiceList({ limit }) {
  const visibleServices = limit === undefined ? services : services.slice(0, limit)

  return (
    <ul className="divide-y divide-border border-y border-border">
      {visibleServices.map((service) => (
        <li key={service.id} className="relative flex flex-wrap items-center justify-between gap-5 py-6 hover:bg-muted/60">
          <Link
            to={`/reservar?servicio=${encodeURIComponent(service.id)}`}
            aria-label={`Reservar ${service.name}`}
            className="relative flex w-full flex-wrap items-center justify-between gap-5 after:absolute after:inset-0"
          >
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-2xl font-medium tracking-tight">{service.name}</span>
              <span className="mt-1 block text-sm text-muted-foreground">{service.description}</span>
            </span>
            <span className="flex shrink-0 items-center gap-5">
              <span className="text-right">
                <span className="block font-medium tabular-nums">{formatCLP(service.price)}</span>
                <span className="mt-1 block text-xs tabular-nums text-muted-foreground">{service.duration} min</span>
              </span>
              <Button variant="outline" tabIndex={-1} aria-hidden="true">Reservar</Button>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
