import { useEffect, useState } from "react"
import { getApiErrorMessage } from "@/api/axiosClient"
import { getMyBarberProfile, updateMyBarberProfile } from "@/api/barbershopApi"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function BarberProfile() {
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState({ specialty: "", description: "", photo: "" })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  useEffect(() => {
    let active = true
    getMyBarberProfile()
      .then((barber) => {
        if (!active) return
        setProfile(barber)
        setForm({
          specialty: barber.specialty ?? "",
          description: barber.description ?? "",
          photo: barber.profilePhotoUrl ?? "",
        })
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, "No se pudo cargar el perfil de barbero."))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  async function saveProfile(event) {
    event.preventDefault()
    setSaving(true)
    setError("")
    setNotice("")
    try {
      const barber = await updateMyBarberProfile(form)
      setProfile(barber)
      setNotice("Tu perfil público fue actualizado.")
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo guardar el perfil."))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <main className="mx-auto max-w-6xl px-5 py-12 text-sm text-muted-foreground">Cargando perfil…</main>

  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] max-w-4xl px-5 py-12 sm:px-8">
      <p className="text-xs font-medium text-primary">Tu espacio de trabajo</p>
      <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight">Perfil profesional</h1>
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="mt-4 text-sm text-emerald-700">{notice}</p>}
      <Card className="mt-8 border-foreground/[0.08] bg-card">
        <CardHeader><CardTitle>Información pública</CardTitle><p className="text-sm text-muted-foreground">{profile?.name} · {profile?.email}</p></CardHeader>
        <CardContent>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="barber-specialty">Especialidad</Label><Input id="barber-specialty" value={form.specialty} onChange={(event) => setForm({ ...form, specialty: event.target.value })} maxLength={120} required /></div>
            <div className="space-y-2"><Label htmlFor="barber-description">Descripción para Nosotros</Label><textarea id="barber-description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} maxLength={800} rows={5} className="w-full resize-y rounded-xl border border-input bg-card px-3.5 py-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" /></div>
            <div className="space-y-2"><Label htmlFor="barber-photo">Foto de perfil (URL HTTPS)</Label><Input id="barber-photo" type="url" value={form.photo} onChange={(event) => setForm({ ...form, photo: event.target.value })} placeholder="https://…" maxLength={500} /></div>
            <Button type="submit" disabled={saving}>{saving ? "Guardando…" : "Guardar perfil"}</Button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
