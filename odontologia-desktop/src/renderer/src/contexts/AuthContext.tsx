import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from 'react'

import type { User } from '@renderer/types/appointment'
import {
  UNAUTHORIZED_EVENT,
  clearSession,
  getStoredUser,
  getToken,
  login as apiLogin,
  register as apiRegister,
  saveSession
} from '@renderer/lib/api'

interface AuthContextValue {
  user: User | null
  token: string | null
  loading: boolean
  isAuthenticated: boolean
  login: (email: string, senha: string) => Promise<void>
  register: (nome: string, email: string, senha: string, inviteCode: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => getStoredUser())
  const [token, setToken] = useState<string | null>(() => getToken())

  useEffect(() => {
    const handleUnauthorized = (): void => {
      setUser(null)
      setToken(null)
    }

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
  }, [])

  const login = useCallback(async (email: string, senha: string) => {
    const data = await apiLogin(email, senha)
    saveSession(data.user, data.token)
    setUser(data.user)
    setToken(data.token)
  }, [])

  const register = useCallback(
    async (nome: string, email: string, senha: string, inviteCode: string) => {
      const data = await apiRegister(nome, email, senha, inviteCode)
      saveSession(data.user, data.token)
      setUser(data.user)
      setToken(data.token)
    },
    []
  )

  const logout = useCallback(() => {
    clearSession()
    setUser(null)
    setToken(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading: false,
      isAuthenticated: !!token,
      login,
      register,
      logout
    }),
    [user, token, login, register, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  }
  return context
}
