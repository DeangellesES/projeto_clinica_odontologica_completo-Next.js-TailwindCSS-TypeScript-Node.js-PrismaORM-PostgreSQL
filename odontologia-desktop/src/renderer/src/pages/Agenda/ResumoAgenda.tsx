import { useMemo } from 'react'

import type { Appointment } from '@renderer/types/appointment'
import { countServices, getNextAppointmentTime, getServiceStyle } from '@renderer/lib/appointments'

interface ResumoAgendaProps {
  agendamentos: Appointment[]
  dataSelecionada: Date
}

export default function ResumoAgenda({ agendamentos, dataSelecionada }: ResumoAgendaProps) {
  const totalAgendamentos = agendamentos.length

  const proximoHorario = useMemo(
    () => getNextAppointmentTime(agendamentos, dataSelecionada),
    [agendamentos, dataSelecionada]
  )

  const servicos = useMemo(
    () => Array.from(countServices(agendamentos).entries()),
    [agendamentos]
  )

  return (
    <div className="mt-7 flex flex-col gap-8">
      <section>
        <h3 className="mb-3 text-xs font-bold text-gray-900">Resumo do Dia</h3>

        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col items-center justify-center rounded-lg border border-gray-300 p-3">
            <span className="text-3xl font-bold text-gray-900">{totalAgendamentos}</span>
            <span className="mt-1 text-[11px] text-gray-600">Agendamentos</span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-lg border border-gray-300 p-3">
            <span className="text-3xl font-bold text-gray-900">{proximoHorario}</span>
            <span className="mt-1 text-[11px] text-gray-600">Próximo</span>
          </div>
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-xs font-bold text-gray-900">Serviços</h3>

        <div className="flex flex-wrap gap-2">
          {servicos.length === 0 && (
            <p className="text-[11px] text-gray-400">Nenhum serviço agendado neste dia.</p>
          )}

          {servicos.map(([servico, quantidade]) => {
            const estilo = getServiceStyle(servico)

            return (
              <span
                key={servico}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${estilo.bg} ${estilo.text}`}
              >
                {estilo.emoji} {servico} ({quantidade})
              </span>
            )
          })}
        </div>
      </section>
    </div>
  )
}
