import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from 'react'

import type { Appointment } from '@renderer/types/appointment'
import { fetchAppointments } from '@renderer/lib/api'

const REFRESH_INTERVAL_MS = 30_000

interface AppointmentsContextValue {
  appointments: Appointment[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

const AppointmentsContext = createContext<AppointmentsContextValue | null>(null)

export function AppointmentsProvider({ children }: { children: ReactNode }) {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const data = await fetchAppointments()
      setAppointments(data)
      setError(null)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os agendamentos.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()

    const interval = setInterval(refresh, REFRESH_INTERVAL_MS)
    const handleFocus = (): void => {
      refresh()
    }

    window.addEventListener('focus', handleFocus)

    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', handleFocus)
    }
  }, [refresh])

  const value = useMemo<AppointmentsContextValue>(
    () => ({ appointments, loading, error, refresh }),
    [appointments, loading, error, refresh]
  )

  return <AppointmentsContext.Provider value={value}>{children}</AppointmentsContext.Provider>
}

export function useAppointments(): AppointmentsContextValue {
  const context = useContext(AppointmentsContext)
  if (!context) {
    throw new Error('useAppointments deve ser usado dentro de um AppointmentsProvider')
  }
  return context
}
