import { useMemo, useState } from 'react'
import { Pencil, Search, Trash2 } from 'lucide-react'

import type { Appointment } from '@renderer/types/appointment'
import {
  HORARIOS_DISPONIVEIS,
  getServiceStyle,
  toDateKey
} from '@renderer/lib/appointments'
import { ApiError, deleteAppointment } from '@renderer/lib/api'
import NovoAgendamentoModal from '@renderer/components/NovoAgendamentoModal'

interface GradeHorariosProps {
  dataSelecionada: Date
  agendamentos: Appointment[]
  loading?: boolean
  onRefresh: () => Promise<void>
  onSelecionarHoje: () => void
}

export default function GradeHorarios({
  dataSelecionada,
  agendamentos,
  loading,
  onRefresh,
  onSelecionarHoje
}: GradeHorariosProps) {
  const [busca, setBusca] = useState('')
  const [editando, setEditando] = useState<Appointment | null>(null)
  const [excluindo, setExcluindo] = useState<string | null>(null)

  const horarios = useMemo(() => {
    const extras = agendamentos
      .map((agendamento) => agendamento.hora)
      .filter((hora) => !HORARIOS_DISPONIVEIS.includes(hora))

    return Array.from(new Set([...HORARIOS_DISPONIVEIS, ...extras])).sort()
  }, [agendamentos])

  const agendamentosPorHorario = useMemo(() => {
    const map = new Map<string, Appointment>()
    for (const agendamento of agendamentos) {
      map.set(agendamento.hora, agendamento)
    }
    return map
  }, [agendamentos])

  const filtroAtivo = busca.trim().length > 0

  const horariosVisiveis = useMemo(() => {
    if (!filtroAtivo) return horarios

    const termo = busca.trim().toLowerCase()
    const encontrados = agendamentos.filter(
      (agendamento) =>
        agendamento.nome.toLowerCase().includes(termo) ||
        agendamento.telefone.includes(termo) ||
        agendamento.servico.toLowerCase().includes(termo) ||
        agendamento.dentista.toLowerCase().includes(termo)
    )

    return encontrados.map((agendamento) => agendamento.hora)
  }, [busca, filtroAtivo, horarios, agendamentos])

  async function excluirAgendamento(agendamento: Appointment): Promise<void> {
    const confirmar = window.confirm(
      `Deseja excluir o agendamento de "${agendamento.nome}" às ${agendamento.hora}?`
    )

    if (!confirmar) return

    setExcluindo(agendamento.id)

    try {
      await deleteAppointment(agendamento.id)
      await onRefresh()
    } catch (err) {
      const mensagem =
        err instanceof ApiError
          ? err.message
          : 'Não foi possível excluir o agendamento.'
      alert(mensagem)
    } finally {
      setExcluindo(null)
    }
  }

  function irParaHoje(): void {
    setBusca('')
    onSelecionarHoje()
  }

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex h-[66px] min-h-[66px] items-center gap-4 border-b border-gray-300 px-6">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar Paciente..."
            className="h-[36px] w-full rounded-lg border border-gray-300 pl-9 pr-3 text-sm text-gray-700 outline-none transition-colors focus:border-emerald-500"
          />
        </div>

        <button
          onClick={irParaHoje}
          className="h-[36px] rounded-lg border border-gray-300 px-5 text-sm text-gray-700 transition-colors hover:bg-gray-50"
        >
          Hoje
        </button>
      </div>

      <div className="flex flex-col gap-3 p-5">
        {loading && <p className="text-sm text-gray-400">Carregando agendamentos...</p>}

        {!loading && filtroAtivo && horariosVisiveis.length === 0 && (
          <p className="py-6 text-center text-sm text-gray-400">
            Nenhum agendamento encontrado para a busca.
          </p>
        )}

        {!filtroAtivo && agendamentos.length === 0 && (
          <p className="pb-2 text-center text-xs text-gray-400">
            Nenhum agendamento para {toDateKey(dataSelecionada)}.
          </p>
        )}

        {horariosVisiveis.map((horario) => {
          const agendamento = agendamentosPorHorario.get(horario)

          return (
            <div
              key={horario}
              className="flex min-h-[57px] items-center rounded-xl border border-dashed border-gray-300 px-3 py-3"
            >
              {agendamento ? (
                <div className="flex w-full items-center gap-4">
                  <span className="min-w-[42px] text-xs font-semibold text-emerald-600">
                    {horario}
                  </span>

                  <div className="flex-1 border border-emerald-200 bg-emerald-50 rounded-lg px-4 py-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {agendamento.nome}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {getServiceStyle(agendamento.servico).emoji}{' '}
                          {agendamento.servico} · {agendamento.dentista} ·{' '}
                          {agendamento.telefone}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-emerald-700">
                          Agendado
                        </span>

                        <button
                          onClick={() => setEditando(agendamento)}
                          title="Editar agendamento"
                          className="rounded-lg p-1.5 text-emerald-600 transition-colors hover:bg-emerald-100"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => excluirAgendamento(agendamento)}
                          disabled={excluindo === agendamento.id}
                          title="Excluir agendamento"
                          className="rounded-lg p-1.5 text-red-500 transition-colors hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <span className="text-xs font-semibold text-gray-300">{horario}</span>
              )}
            </div>
          )
        })}
      </div>

      <NovoAgendamentoModal
        aberto={!!editando}
        onFechar={() => setEditando(null)}
        agendamento={editando}
      />
    </div>
  )
}
