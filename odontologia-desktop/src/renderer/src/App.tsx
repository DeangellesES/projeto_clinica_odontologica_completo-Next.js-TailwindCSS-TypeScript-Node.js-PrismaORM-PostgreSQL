import { useMemo, useState } from 'react'
import { CalendarDays, Users, Clock, CircleCheck } from 'lucide-react'

import { AuthProvider, useAuth } from './contexts/AuthContext'
import { AppointmentsProvider, useAppointments } from './contexts/AppointmentsContext'

import Sidebar from './components/Sidebar'
import Header from './components/Header'
import AgendaDia from './components/AgendaDia'
import CardResumo from './components/CardResumo'
import Login from './components/Login'
import Agenda from './pages/Agenda/Agenda'
import Pacientes from './pages/Pacientes/Pacientes'

import {
  countAppointmentsOnDate,
  countUpcomingPatients,
  countWeekAppointments,
  getNextAppointmentTime,
  getRelativeDayLabel
} from './lib/appointments'

type Pagina = 'dashboard' | 'agenda' | 'pacientes'

function Dashboard() {
  const { appointments } = useAppointments()
  const [offsetDia, setOffsetDia] = useState(0)

  const dataSelecionada = useMemo(() => {
    const data = new Date()
    data.setDate(data.getDate() + offsetDia)
    return data
  }, [offsetDia])

  const resumo = useMemo(() => {
    const agora = new Date()

    return {
      doDia: countAppointmentsOnDate(appointments, dataSelecionada),
      pacientes: countUpcomingPatients(appointments, agora),
      proximoHorario: getNextAppointmentTime(appointments, dataSelecionada, agora),
      semana: countWeekAppointments(appointments, agora)
    }
  }, [appointments, dataSelecionada])

  const tituloDia = `Agendamentos de ${getRelativeDayLabel(dataSelecionada)}`

  return (
    <div className="min-h-full w-full py-6">
      <div className="grid w-full grid-cols-4 gap-4">
        <CardResumo
          titulo={tituloDia}
          valor={String(resumo.doDia)}
          Icone={CalendarDays}
          cor="text-emerald-500"
        />

        <CardResumo
          titulo="Pacientes a serem atendidos"
          valor={String(resumo.pacientes)}
          Icone={Users}
          cor="text-blue-500"
        />

        <CardResumo
          titulo="Próximo Horário"
          valor={resumo.proximoHorario}
          Icone={Clock}
          cor="text-orange-500"
        />

        <CardResumo
          titulo="Consultas esta Semana"
          valor={String(resumo.semana)}
          Icone={CircleCheck}
          cor="text-green-600"
        />
      </div>

      <AgendaDia
        dataSelecionada={dataSelecionada}
        onAnterior={() => setOffsetDia((atual) => atual - 1)}
        onProximo={() => setOffsetDia((atual) => atual + 1)}
      />
    </div>
  )
}

function Workspace() {
  const { error } = useAppointments()
  const [paginaAtiva, setPaginaAtiva] = useState<Pagina>('dashboard')

  const titulos: Record<Pagina, string> = {
    dashboard: 'Resumo',
    agenda: 'Agenda',
    pacientes: 'Pacientes'
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white">
      <Sidebar paginaAtiva={paginaAtiva} onNavegar={setPaginaAtiva} />

      <main className="flex min-w-0 flex-1 flex-col bg-white">
        <Header titulo={titulos[paginaAtiva]} />

        {error && (
          <div className="border-b border-red-200 bg-red-50 px-6 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <div
          className={`min-h-0 min-w-0 flex-1 px-6 ${
            paginaAtiva === 'agenda' ? 'overflow-hidden' : 'overflow-y-auto'
          }`}
        >
          {paginaAtiva === 'dashboard' && <Dashboard />}

          {paginaAtiva === 'agenda' && (
            <div className="flex h-full min-h-0 w-full min-w-0">
              <Agenda />
            </div>
          )}

          {paginaAtiva === 'pacientes' && (
            <div className="min-h-full w-full">
              <Pacientes />
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

function AppGate() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white">
        <p className="text-sm text-gray-500">Carregando...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Login />
  }

  return (
    <AppointmentsProvider>
      <Workspace />
    </AppointmentsProvider>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppGate />
    </AuthProvider>
  )
}

export default App
