import { useEffect, useState } from "react"
import { Scissors, UserRound } from "lucide-react"
import { getApiErrorMessage } from "@/api/axiosClient"
import { getAboutDescription, getBarbers } from "@/api/barbershopApi"
import { Card, CardContent } from "@/components/ui/card"

export function Nosotros() {
  const [barbers, setBarbers] = useState([])
  const [about, setAbout] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    Promise.all([getBarbers(), getAboutDescription()])
      .then(([items, description]) => {
        if (active) {
          setBarbers(items)
          setAbout(description)
        }
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, "No se pudieron cargar los perfiles."))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] max-w-6xl px-5 py-12 sm:px-8">
      <p className="text-xs font-medium text-primary">El equipo</p>
      <h1 className="mt-2 font-heading text-5xl font-semibold tracking-tight sm:text-7xl">Nosotros</h1>
      <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
        Conoce a nuestros barberos, su experiencia y los servicios que ofrecen.
      </p>
      {about && <p className="mt-8 max-w-3xl whitespace-pre-wrap text-base leading-7 text-muted-foreground">{about}</p>}
      {error && <p role="alert" className="mt-8 text-sm text-destructive">{error}</p>}
      {loading ? (
        <p className="mt-8 text-sm text-muted-foreground">Cargando perfiles…</p>
      ) : barbers.length ? (
        <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Perfiles de barberos">
          {barbers.map((barber) => (
            <Card key={barber.id} className="overflow-hidden border-foreground/[0.08] bg-card">
              {barber.profilePhotoUrl ? (
                <img src={barber.profilePhotoUrl} alt={`Foto de ${barber.name}`} className="h-56 w-full object-cover" />
              ) : (
                <div className="grid h-56 place-items-center bg-muted text-muted-foreground"><UserRound size={42} /></div>
              )}
              <CardContent className="p-5">
                <h2 className="font-heading text-2xl font-medium">{barber.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{barber.experienceYears != null ? `${barber.experienceYears} años de experiencia` : "Años de experiencia no indicados"}</p>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{barber.description || "Este barbero aún no ha agregado su descripción."}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(barber.services ?? []).map((service) => (
                    <span key={service.id ?? service.name} className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs">
                      <Scissors size={12} />{service.name}
                    </span>
                  ))}
                </div>
                {barber.portfolioPhotos?.length > 0 && (
                  <div className="mt-5 grid grid-cols-3 gap-2">
                    {barber.portfolioPhotos.map((photo) => (
                      <img key={photo.id ?? photo.url} src={photo.url} alt={photo.altText || `Trabajo de ${barber.name}`} className="aspect-square rounded-lg object-cover" />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </section>
      ) : (
        <p className="mt-10 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Aún no hay perfiles publicados.
        </p>
      )}
    </main>
  )
}
