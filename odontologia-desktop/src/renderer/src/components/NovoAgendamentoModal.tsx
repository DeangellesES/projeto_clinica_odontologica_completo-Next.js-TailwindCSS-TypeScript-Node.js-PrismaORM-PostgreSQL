import { useEffect, useMemo, useState } from 'react'
import { Loader2, X } from 'lucide-react'

import type { Appointment } from '@renderer/types/appointment'
import {
  HORARIOS_DISPONIVEIS,
  SERVICOS,
  parseAppointmentDate,
  toDateKey
} from '@renderer/lib/appointments'
import {
  ApiError,
  createAppointment,
  fetchDisponibilidade,
  updateAppointment
} from '@renderer/lib/api'
import { useAppointments } from '@renderer/contexts/AppointmentsContext'

interface NovoAgendamentoModalProps {
  aberto: boolean
  onFechar: () => void
  agendamento?: Appointment | null
}

export default function NovoAgendamentoModal({
  aberto,
  onFechar,
  agendamento = null
}: NovoAgendamentoModalProps) {
  const { refresh } = useAppointments()
  const editando = !!agendamento

  const [paciente, setPaciente] = useState('')
  const [telefone, setTelefone] = useState('')
  const [servico, setServico] = useState('')
  const [dentista, setDentista] = useState('')
  const [data, setData] = useState('')
  const [horario, setHorario] = useState('')
  const [horariosOcupados, setHorariosOcupados] = useState<string[]>([])
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    if (!aberto) return

    setErro(null)

    if (agendamento) {
      setPaciente(agendamento.nome)
      setTelefone(agendamento.telefone)
      setServico(agendamento.servico)
      setDentista(agendamento.dentista)
      setData(toDateKey(parseAppointmentDate(agendamento)))
      setHorario(agendamento.hora)
    } else {
      setPaciente('')
      setTelefone('')
      setServico('')
      setDentista('')
      setData(toDateKey(new Date()))
      setHorario('')
    }
  }, [aberto, agendamento])

  useEffect(() => {
    if (!aberto || !data) {
      setHorariosOcupados([])
      return
    }

    let cancelado = false

    fetchDisponibilidade(data)
      .then((res) => {
        if (!cancelado) setHorariosOcupados(res.horariosOcupados)
      })
      .catch(() => {
        if (!cancelado) setHorariosOcupados([])
      })

    return () => {
      cancelado = true
    }
  }, [aberto, data])

  const opcoesHorario = useMemo(() => {
    if (agendamento && !HORARIOS_DISPONIVEIS.includes(agendamento.hora)) {
      return [...HORARIOS_DISPONIVEIS, agendamento.hora].sort()
    }
    return [...HORARIOS_DISPONIVEIS]
  }, [agendamento])

  function fechar(): void {
    if (salvando) return
    onFechar()
  }

  async function salvarAgendamento(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    setErro(null)

    if (
      !paciente.trim() ||
      !telefone.trim() ||
      !servico ||
      !dentista.trim() ||
      !data ||
      !horario
    ) {
      setErro('Preencha todos os campos obrigatórios.')
      return
    }

    setSalvando(true)

    try {
      const payload = {
        nome: paciente.trim(),
        telefone: telefone.trim(),
        servico,
        dentista: dentista.trim(),
        data,
        hora: horario
      }

      if (agendamento) {
        await updateAppointment(agendamento.id, payload)
      } else {
        await createAppointment(payload)
      }

      await refresh()
      onFechar()
    } catch (err) {
      setErro(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível salvar o agendamento. Tente novamente.'
      )
    } finally {
      setSalvando(false)
    }
  }

  if (!aberto) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-800">
            {editando ? 'Editar Agendamento' : 'Novo Agendamento'}
          </h2>

          <button onClick={fechar} className="text-gray-400 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        {erro && (
          <div className="mx-6 mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {erro}
          </div>
        )}

        <form onSubmit={salvarAgendamento} className="flex flex-col gap-5 p-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Nome do Paciente
            </label>
            <input
              type="text"
              value={paciente}
              onChange={(e) => setPaciente(e.target.value)}
              placeholder="Digite o nome do paciente"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-[#000] outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Telefone</label>
            <input
              type="tel"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              placeholder="(00) 00000-0000"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-[#000] outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Serviço</label>
            <select
              value={servico}
              onChange={(e) => setServico(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-[#000] outline-none focus:border-emerald-500"
            >
              <option value="" disabled>
                Selecione um serviço
              </option>
              {SERVICOS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Nome do Dentista</label>
            <input
              type="text"
              value={dentista}
              onChange={(e) => setDentista(e.target.value)}
              placeholder="Digite o nome do dentista"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-[#000] outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Data</label>
              <input
                type="date"
                value={data}
                onChange={(e) => setData(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-[#000] outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Horário</label>
              <select
                value={horario}
                onChange={(e) => setHorario(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-[#000] outline-none focus:border-emerald-500"
              >
                <option value="" disabled>
                  Selecione
                </option>
                {opcoesHorario.map((item) => {
                  const ocupado =
                    horariosOcupados.includes(item) &&
                    (!agendamento || agendamento.hora !== item)

                  return (
                    <option key={item} value={item} disabled={ocupado}>
                      {item}
                      {ocupado ? ' (ocupado)' : ''}
                    </option>
                  )
                })}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={fechar}
              className="rounded-lg px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-100"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={salvando}
              className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {salvando && <Loader2 size={16} className="animate-spin" />}
              {editando ? 'Salvar Alterações' : 'Agendar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
