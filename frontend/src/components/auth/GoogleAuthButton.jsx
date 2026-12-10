import { useState } from "react"
import { getGoogleAuthorizationUrl } from "@/api/authApi"
import { getApiErrorMessage } from "@/api/axiosClient"
import { Button } from "@/components/ui/button"

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="size-4">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 5)" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94a11.05 11.05 0 0 1-4.8 7.24l7.73 6C44.38 38.05 46.98 31.92 46.98 24.55Z" />
      <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.2a23.9 23.9 0 0 0 0 21.58l7.98-6.2Z" transform="translate(0 5)" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.2C6.51 42.62 14.62 48 24 48Z" transform="translate(0 -5)" />
    </svg>
  )
}

export function GoogleAuthButton({ flow, children }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function beginGoogleAuth() {
    setLoading(true)
    setError("")

    try {
      const authorizationUrl = await getGoogleAuthorizationUrl(flow)
      window.location.assign(authorizationUrl)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "No se pudo iniciar el acceso con Google."))
      setLoading(false)
    }
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        className="h-11 w-full gap-2"
        onClick={beginGoogleAuth}
        disabled={loading}
      >
        <GoogleMark />
        {loading ? "Conectando con Google..." : children}
      </Button>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
