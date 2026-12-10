import { useEffect, useState } from "react"
import { CalendarDays, UserRound } from "lucide-react"
import { getApiErrorMessage } from "@/api/axiosClient"
import { getClientProfile, getMyAppointments, updateClientProfile, uploadClientPhoto } from "@/api/barbershopApi"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatCLP, formatDate } from "@/lib/formatters"

export function ClientProfile() {
  const [profile, setProfile] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [form, setForm] = useState({ name: "", phone: "" })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [photoSaving, setPhotoSaving] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  useEffect(() => {
    let active = true
    Promise.all([getClientProfile(), getMyAppointments()])
      .then(([client, items]) => {
        if (!active) return
        setProfile(client)
        setForm({ name: client.name ?? "", phone: client.phone ?? "" })
        setAppointments(items)
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, "No se pudo cargar tu perfil."))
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
      const updated = await updateClientProfile(form)
      setProfile(updated)
      setForm({ name: updated.name ?? "", phone: updated.phone ?? "" })
      setNotice("Perfil actualizado.")
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo guardar el perfil."))
    } finally {
      setSaving(false)
    }
  }

  async function changePhoto(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setPhotoSaving(true)
    setError("")
    setNotice("")
    try {
      const photoUrl = await uploadClientPhoto(file)
      setProfile((current) => ({ ...current, photoUrl }))
      setNotice("Foto de perfil actualizada.")
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo actualizar la foto."))
    } finally {
      setPhotoSaving(false)
      event.target.value = ""
    }
  }

  if (loading) return <main className="mx-auto max-w-5xl px-5 py-12 text-sm text-muted-foreground">Cargando perfil…</main>

  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] max-w-5xl px-5 py-12 sm:px-8">
      <p className="text-xs font-medium text-primary">Tu espacio</p>
      <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight">Mi perfil</h1>
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="mt-4 text-sm text-emerald-700">{notice}</p>}
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[340px_1fr]">
        <Card className="border-foreground/[0.08] bg-card">
          <CardContent className="flex flex-col items-center p-6 text-center">
            {profile?.photoUrl ? (
              <img src={profile.photoUrl} alt="Foto de perfil" className="size-28 rounded-full object-cover" />
            ) : (
              <span className="grid size-28 place-items-center rounded-full bg-muted text-muted-foreground"><UserRound size={36} /></span>
            )}
            <Label htmlFor="client-photo" className="mt-4 cursor-pointer text-sm font-medium text-primary hover:underline">
              {photoSaving ? "Subiendo foto…" : "Cambiar foto"}
            </Label>
            <Input id="client-photo" type="file" accept="image/*" onChange={changePhoto} disabled={photoSaving} className="sr-only" />
            <p className="mt-4 w-full text-left text-xs text-muted-foreground">Correo (no editable)</p>
            <p className="mt-1 w-full truncate text-left text-sm">{profile?.email}</p>
          </CardContent>
        </Card>
        <Card className="border-foreground/[0.08] bg-card">
          <CardHeader><CardTitle>Datos personales</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={saveProfile} className="space-y-4">
              <div className="space-y-2"><Label htmlFor="profile-name">Nombre</Label><Input id="profile-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required maxLength={120} /></div>
              <div className="space-y-2"><Label htmlFor="profile-phone">Teléfono</Label><Input id="profile-phone" type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} maxLength={30} /></div>
              <p className="text-xs text-muted-foreground">El correo y la contraseña no se pueden editar desde el perfil.</p>
              <Button type="submit" disabled={saving}>{saving ? "Guardando…" : "Guardar cambios"}</Button>
            </form>
          </CardContent>
        </Card>
      </div>
      <section className="mt-10">
        <div className="mb-4 flex items-center gap-2"><CalendarDays size={18} className="text-primary" /><h2 className="font-heading text-2xl font-medium">Mis reservas e historial</h2></div>
        {appointments.length ? (
          <div className="space-y-3">
            {appointments.map((appointment) => (
              <Card key={appointment.id} className="border-foreground/[0.08] bg-card">
                <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div><p className="font-medium">{appointment.service?.name ?? appointment.serviceName}</p><p className="mt-1 text-sm text-muted-foreground">{appointment.barber?.name ?? appointment.barberName} · {formatDate(appointment.date)} · {appointment.time}</p></div>
                  <div className="text-right"><p className="text-sm">{appointment.status}</p><p className="mt-1 text-xs text-muted-foreground">{formatCLP(appointment.price)}</p></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">Todavía no tienes reservas en tu historial.</p>}
      </section>
    </main>
  )
}
