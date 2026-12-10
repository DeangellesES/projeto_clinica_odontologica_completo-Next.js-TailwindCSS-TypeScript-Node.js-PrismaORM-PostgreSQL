import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import type { Appointment } from '@renderer/types/appointment'
import { getDatesWithAppointments, isSameDay } from '@renderer/lib/appointments'

interface CalendarioProps {
  dataSelecionada: Date
  onSelecionarDia: (data: Date) => void
  agendamentos: Appointment[]
}

export default function Calendario({
  dataSelecionada,
  onSelecionarDia,
  agendamentos
}: CalendarioProps) {
  const [mesAtual, setMesAtual] = useState(
    new Date(dataSelecionada.getFullYear(), dataSelecionada.getMonth(), 1)
  )

  const datasComAgendamento = useMemo(
    () => getDatesWithAppointments(agendamentos),
    [agendamentos]
  )

  const primeiroDia = new Date(mesAtual.getFullYear(), mesAtual.getMonth(), 1)
  const ultimoDia = new Date(mesAtual.getFullYear(), mesAtual.getMonth() + 1, 0)

  const inicioSemana = primeiroDia.getDay()
  const totalDias = ultimoDia.getDate()

  const totalCelulas = Math.ceil((inicioSemana + totalDias) / 7) * 7

  const dias = Array.from(
    { length: totalCelulas },
    (_, index) =>
      new Date(mesAtual.getFullYear(), mesAtual.getMonth(), index - inicioSemana + 1)
  )

  const alterarMes = (quantidade: number): void => {
    setMesAtual(new Date(mesAtual.getFullYear(), mesAtual.getMonth() + quantidade, 1))
  }

  const selecionarDia = (dia: Date): void => {
    onSelecionarDia(dia)

    if (
      dia.getMonth() !== mesAtual.getMonth() ||
      dia.getFullYear() !== mesAtual.getFullYear()
    ) {
      setMesAtual(new Date(dia.getFullYear(), dia.getMonth(), 1))
    }
  }

  const nomeMes = mesAtual.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  })

  return (
    <div className="w-full">
      <div className="mb-4 flex items-center justify-between">
        <button
          onClick={() => alterarMes(-1)}
          className="text-gray-700 transition-colors hover:text-green-600"
        >
          <ChevronLeft size={18} />
        </button>

        <h3 className="text-xs font-semibold text-gray-800">{nomeMes}</h3>

        <button
          onClick={() => alterarMes(1)}
          className="text-gray-700 transition-colors hover:text-green-600"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="mb-2 grid grid-cols-7">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((dia) => (
          <div
            key={dia}
            className="py-1 text-center text-[10px] font-medium text-gray-500"
          >
            {dia}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1">
        {dias.map((dia, index) => {
          const diaAtual = dia.getMonth() === mesAtual.getMonth()
          const selecionado = isSameDay(dia, dataSelecionada)
          const possuiAgendamento =
            diaAtual && datasComAgendamento.some((data) => isSameDay(data, dia))

          return (
            <button
              key={index}
              onClick={() => selecionarDia(dia)}
              className={`
                flex h-[29px] w-full items-center justify-center rounded-lg text-xs transition-colors
                ${!diaAtual ? 'text-gray-400' : 'text-gray-800'}
                ${
                  selecionado
                    ? 'bg-gray-900 font-semibold text-white'
                    : possuiAgendamento
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'hover:bg-gray-100'
                }
              `}
            >
              {dia.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}
