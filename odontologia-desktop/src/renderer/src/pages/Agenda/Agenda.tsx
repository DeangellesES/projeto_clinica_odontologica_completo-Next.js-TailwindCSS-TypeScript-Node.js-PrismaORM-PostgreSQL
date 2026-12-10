import { useMemo, useState } from 'react'

import { useAppointments } from '@renderer/contexts/AppointmentsContext'
import { filterAppointmentsByDate } from '@renderer/lib/appointments'

import Calendario from './Calendario'
import ResumoAgenda from './ResumoAgenda'
import GradeHorarios from './GradeHorarios'

export default function Agenda() {
  const { appointments, loading, refresh } = useAppointments()

  const [dataSelecionada, setDataSelecionada] = useState(new Date())

  const agendamentosDoDia = useMemo(
    () => filterAppointmentsByDate(appointments, dataSelecionada),
    [appointments, dataSelecionada]
  )

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <aside className="w-[260px] min-w-[260px] overflow-y-auto border-r border-gray-300 p-6">
        <Calendario
          key={`${dataSelecionada.getFullYear()}-${dataSelecionada.getMonth()}`}
          dataSelecionada={dataSelecionada}
          onSelecionarDia={setDataSelecionada}
          agendamentos={appointments}
        />

        <ResumoAgenda
          agendamentos={agendamentosDoDia}
          dataSelecionada={dataSelecionada}
        />
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto">
        <GradeHorarios
          dataSelecionada={dataSelecionada}
          agendamentos={agendamentosDoDia}
          loading={loading}
          onRefresh={refresh}
          onSelecionarHoje={() => setDataSelecionada(new Date())}
        />
      </main>
    </div>
  )
}
