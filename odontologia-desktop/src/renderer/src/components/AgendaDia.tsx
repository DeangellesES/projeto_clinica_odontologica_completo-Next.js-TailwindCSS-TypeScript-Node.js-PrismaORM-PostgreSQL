import { useMemo } from 'react'
import { ChevronLeft, ChevronRight, UserRound } from 'lucide-react'

import { useAppointments } from '@renderer/contexts/AppointmentsContext'
import {
  filterAppointmentsByDate,
  formatDateBR,
  getRelativeDayLabel,
  getServiceStyle
} from '@renderer/lib/appointments'

function rotuloDia(dataSelecionada: Date): string {
  return getRelativeDayLabel(dataSelecionada)
}

interface AgendaDiaProps {
  dataSelecionada: Date
  onAnterior: () => void
  onProximo: () => void
}

export default function AgendaDia({ dataSelecionada, onAnterior, onProximo }: AgendaDiaProps) {
  const { appointments, loading } = useAppointments()

  const rotulo = useMemo(() => rotuloDia(dataSelecionada), [dataSelecionada])

  const agendamentos = useMemo(
    () => filterAppointmentsByDate(appointments, dataSelecionada),
    [appointments, dataSelecionada]
  )

  return (
    <section className="w-full pt-10">
      <div className="mb-6 flex w-full items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-900">Agenda do Dia</h2>
          <p className="mt-1 text-xs text-gray-400">{formatDateBR(dataSelecionada)}</p>
        </div>

        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={onAnterior}
            aria-label="Dia anterior"
            className="text-gray-800 transition-colors hover:text-green-600"
          >
            <ChevronLeft size={22} />
          </button>

          <span className="min-w-[90px] text-center text-base font-medium text-gray-800">
            {rotulo}
          </span>

          <button
            type="button"
            onClick={onProximo}
            aria-label="Próximo dia"
            className="text-gray-800 transition-colors hover:text-green-600"
          >
            <ChevronRight size={22} />
          </button>
        </div>
      </div>

      <div className="flex w-full flex-col gap-3">
        {loading && (
          <p className="text-sm text-gray-400">Carregando agendamentos...</p>
        )}

        {!loading && agendamentos.length === 0 && (
          <p className="rounded-xl border border-dashed border-gray-300 px-5 py-8 text-center text-sm text-gray-400">
            Nenhum agendamento para este dia.
          </p>
        )}

        {agendamentos.map((agendamento) => {
          const estilo = getServiceStyle(agendamento.servico)

          return (
            <div
              key={agendamento.id}
              className="flex w-full items-center gap-4 rounded-xl border border-gray-300 bg-white p-5"
            >
              <div className="flex h-[60px] w-[68px] shrink-0 items-center justify-center rounded-2xl bg-gray-200">
                <span className="text-sm font-bold text-gray-900">{agendamento.hora}</span>
              </div>

              <div className="flex flex-col gap-1">
                <span
                  className={`inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide ${estilo.bg} ${estilo.text}`}
                >
                  {estilo.emoji} {agendamento.servico}
                </span>

                <div className="flex items-center gap-2">
                  <UserRound size={17} className="text-gray-800" />
                  <span className="text-sm font-bold text-gray-900">{agendamento.nome}</span>
                </div>

                <span className="text-xs text-gray-400">
                  {agendamento.dentista} · {agendamento.telefone}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
