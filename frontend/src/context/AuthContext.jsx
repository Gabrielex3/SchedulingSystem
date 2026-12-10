import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  getCurrentUser,
  loginWithPassword,
  logoutFromServer,
  registerClient,
} from "@/api/authApi"
import { getApiErrorMessage, isUnauthorizedError } from "@/api/axiosClient"
import { AuthContext } from "@/context/authContext"

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sessionError, setSessionError] = useState("")
  const authRequestVersion = useRef(0)

  const refreshSession = useCallback(async () => {
    const requestVersion = ++authRequestVersion.current
    setLoading(true)
    try {
      const currentUser = await getCurrentUser()
      if (requestVersion !== authRequestVersion.current) return null
      setUser(currentUser)
      setSessionError("")
      return currentUser
    } catch (error) {
      if (requestVersion === authRequestVersion.current) {
        setUser(null)
        setSessionError(getApiErrorMessage(error, "No se pudo verificar la sesión."))
      }
      return null
    } finally {
      if (requestVersion === authRequestVersion.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const requestVersion = authRequestVersion.current

    getCurrentUser()
      .then((currentUser) => {
        if (active && requestVersion === authRequestVersion.current) setUser(currentUser)
      })
      .catch((error) => {
        if (!active || requestVersion !== authRequestVersion.current) return
        if (isUnauthorizedError(error)) {
          setUser(null)
          return
        }
        setSessionError(getApiErrorMessage(error, "No se pudo verificar la sesión."))
      })
      .finally(() => {
        if (active && requestVersion === authRequestVersion.current) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (credentials) => {
    authRequestVersion.current += 1
    const authenticatedUser = await loginWithPassword(credentials)
    setUser(authenticatedUser)
    setSessionError("")
    return authenticatedUser
  }, [])

  const register = useCallback(async (account) => {
    authRequestVersion.current += 1
    const authenticatedUser = await registerClient(account)
    setUser(authenticatedUser)
    setSessionError("")
    return authenticatedUser
  }, [])

  const logout = useCallback(async () => {
    authRequestVersion.current += 1
    try {
      await logoutFromServer()
      setUser(null)
      setSessionError("")
    } catch (error) {
      setSessionError(getApiErrorMessage(error))
      throw error
    }
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    sessionError,
    login,
    register,
    logout,
    refreshSession,
  }), [user, loading, sessionError, login, register, logout, refreshSession])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
