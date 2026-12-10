import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'

import type { PatientRecord } from '@renderer/types/appointment'
import { useAppointments } from '@renderer/contexts/AppointmentsContext'
import { derivePatients, formatDateBR } from '@renderer/lib/appointments'
import {
  ApiError,
  deleteAppointment,
  deletePatient,
  fetchPatients,
  updateAppointment,
  updatePatient
} from '@renderer/lib/api'
import NovoPacienteModal from '@renderer/components/NovoPacienteModal'

interface PacienteLinha {
  key: string
  name: string
  phone: string
  lastVisit: Date | null
  appointmentIds: string[]
  patientId: string | null
}

function chavePaciente(nome: string, telefone: string): string {
  return telefone.trim() || nome.trim().toLowerCase()
}

function ordenarPorVisita(a: PacienteLinha, b: PacienteLinha): number {
  const aTime = a.lastVisit?.getTime() ?? 0
  const bTime = b.lastVisit?.getTime() ?? 0
  return bTime - aTime
}

export default function Pacientes() {
  const { appointments, loading, refresh } = useAppointments()

  const [busca, setBusca] = useState('')
  const [novoPacienteAberto, setNovoPacienteAberto] = useState(false)

  const [pacientesCadastrados, setPacientesCadastrados] = useState<PatientRecord[]>([])
  const [carregandoPacientes, setCarregandoPacientes] = useState(true)

  const [pacienteEditando, setPacienteEditando] = useState<PacienteLinha | null>(null)
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [excluindo, setExcluindo] = useState<string | null>(null)

  const carregarPacientes = useCallback(async () => {
    try {
      const data = await fetchPatients()
      setPacientesCadastrados(data)
    } catch {
      setPacientesCadastrados([])
    } finally {
      setCarregandoPacientes(false)
    }
  }, [])

  useEffect(() => {
    let ativo = true

    fetchPatients()
      .then((data) => {
        if (ativo) setPacientesCadastrados(data)
      })
      .catch(() => {
        if (ativo) setPacientesCadastrados([])
      })
      .finally(() => {
        if (ativo) setCarregandoPacientes(false)
      })

    return () => {
      ativo = false
    }
  }, [])

  const pacientes = useMemo<PacienteLinha[]>(() => {
    const mapa = new Map<string, PacienteLinha>()

    for (const paciente of derivePatients(appointments)) {
      const key = chavePaciente(paciente.name, paciente.phone)
      mapa.set(key, {
        key,
        name: paciente.name,
        phone: paciente.phone,
        lastVisit: paciente.lastVisit,
        appointmentIds: paciente.appointmentIds,
        patientId: null
      })
    }

    for (const registro of pacientesCadastrados) {
      const key = chavePaciente(registro.nome, registro.telefone)
      const existente = mapa.get(key)

      if (existente) {
        existente.patientId = registro.id
        if (!existente.name) existente.name = registro.nome
        if (!existente.phone) existente.phone = registro.telefone
      } else {
        mapa.set(key, {
          key,
          name: registro.nome,
          phone: registro.telefone,
          lastVisit: null,
          appointmentIds: [],
          patientId: registro.id
        })
      }
    }

    return Array.from(mapa.values()).sort(ordenarPorVisita)
  }, [appointments, pacientesCadastrados])

  const pacientesFiltrados = useMemo(
    () =>
      pacientes.filter(
        (paciente) =>
          paciente.name.toLowerCase().includes(busca.toLowerCase()) ||
          paciente.phone.includes(busca)
      ),
    [pacientes, busca]
  )

  function abrirEdicao(paciente: PacienteLinha): void {
    setPacienteEditando(paciente)
    setNome(paciente.name)
    setTelefone(paciente.phone)
    setErro(null)
  }

  function fecharEdicao(): void {
    setPacienteEditando(null)
    setNome('')
    setTelefone('')
    setErro(null)
  }

  async function salvarEdicao(e: React.FormEvent): Promise<void> {
    e.preventDefault()

    if (!pacienteEditando || !nome.trim() || !telefone.trim()) return

    setSalvando(true)
    setErro(null)

    try {
      const tarefas: Promise<unknown>[] = []

      if (pacienteEditando.patientId) {
        tarefas.push(
          updatePatient(pacienteEditando.patientId, {
            nome: nome.trim(),
            telefone: telefone.trim()
          })
        )
      }

      tarefas.push(
        ...pacienteEditando.appointmentIds.map((id) =>
          updateAppointment(id, { nome: nome.trim(), telefone: telefone.trim() })
        )
      )

      await Promise.all(tarefas)
      await Promise.all([refresh(), carregarPacientes()])
      fecharEdicao()
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : 'Não foi possível salvar as alterações.')
    } finally {
      setSalvando(false)
    }
  }

  async function excluirPaciente(paciente: PacienteLinha): Promise<void> {
    const confirmar = window.confirm(
      `Tem certeza que deseja excluir "${paciente.name}" e todos os seus agendamentos?`
    )

    if (!confirmar) return

    setExcluindo(paciente.key)

    try {
      const tarefas: Promise<unknown>[] = []

      if (paciente.patientId) {
        tarefas.push(deletePatient(paciente.patientId))
      }

      tarefas.push(...paciente.appointmentIds.map((id) => deleteAppointment(id)))

      await Promise.all(tarefas)
      await Promise.all([refresh(), carregarPacientes()])
    } catch (err) {
      const mensagem =
        err instanceof ApiError ? err.message : 'Não foi possível excluir o paciente.'
      alert(mensagem)
    } finally {
      setExcluindo(null)
    }
  }

  const carregando = loading || carregandoPacientes

  return (
    <div className="flex min-h-full w-full flex-col gap-6 py-6">
      <div className="flex w-full items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Lista de Pacientes</h2>
          <p className="mt-1 text-sm text-gray-500">Pacientes cadastrados no sistema.</p>
        </div>

        <button
          onClick={() => setNovoPacienteAberto(true)}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700"
        >
          <Plus size={18} />
          Novo Paciente
        </button>
      </div>

      <div className="flex w-full max-w-md items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3">
        <Search size={18} className="text-gray-400" />

        <input
          type="text"
          placeholder="Pesquisar paciente..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="w-full text-sm text-gray-700 outline-none placeholder:text-gray-400"
        />
      </div>

      <div className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-6 py-4">
          <h3 className="font-semibold text-gray-800">Pacientes cadastrados</h3>
          <p className="mt-1 text-sm text-gray-500">
            {pacientesFiltrados.length} paciente(s) encontrado(s)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs uppercase text-gray-500">
                <th className="px-6 py-4 font-medium">Paciente</th>
                <th className="px-6 py-4 font-medium">Telefone</th>
                <th className="px-6 py-4 font-medium">Última consulta</th>
                <th className="px-6 py-4 text-center font-medium">Ações</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {pacientesFiltrados.map((paciente) => (
                <tr key={paciente.key} className="transition hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-gray-800">{paciente.name}</span>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">{paciente.phone}</td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {paciente.lastVisit ? formatDateBR(paciente.lastVisit) : 'Sem consulta'}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-4">
                      <button
                        className="text-sm font-medium text-blue-600 transition hover:text-blue-800"
                        onClick={() => abrirEdicao(paciente)}
                      >
                        Editar
                      </button>

                      <button
                        onClick={() => excluirPaciente(paciente)}
                        disabled={excluindo === paciente.key}
                        className="text-sm font-medium text-red-500 transition hover:text-red-700 disabled:opacity-50"
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>

            {!carregando && pacientesFiltrados.length === 0 && (
              <tbody>
                <tr>
                  <td colSpan={4} className="py-8 text-center text-sm text-gray-500">
                    {busca ? 'Nenhum paciente encontrado.' : 'Nenhum paciente cadastrado ainda.'}
                  </td>
                </tr>
              </tbody>
            )}

            {carregando && (
              <tbody>
                <tr>
                  <td colSpan={4} className="py-8 text-center text-sm text-gray-500">
                    Carregando pacientes...
                  </td>
                </tr>
              </tbody>
            )}
          </table>
        </div>
      </div>

      {pacienteEditando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-800">Editar Paciente</h2>

              <button onClick={fecharEdicao} className="text-gray-400 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>

            {erro && (
              <div className="mx-6 mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {erro}
              </div>
            )}

            <form onSubmit={salvarEdicao} className="flex flex-col gap-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Nome completo
                </label>
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Digite o nome do paciente"
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-[#000] outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Telefone</label>
                <input
                  type="text"
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  placeholder="(00) 00000-0000"
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-[#000] outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={fecharEdicao}
                  className="rounded-lg px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-100"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={salvando}
                  className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {salvando ? 'Salvando...' : 'Salvar Alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <NovoPacienteModal
        aberto={novoPacienteAberto}
        onFechar={() => setNovoPacienteAberto(false)}
        onSalvo={carregarPacientes}
      />
    </div>
  )
}
