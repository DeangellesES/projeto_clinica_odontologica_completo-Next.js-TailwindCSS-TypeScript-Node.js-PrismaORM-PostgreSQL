import { useEffect, useState } from 'react'
import { Loader2, X } from 'lucide-react'

import { ApiError, createPatient } from '@renderer/lib/api'

interface NovoPacienteModalProps {
  aberto: boolean
  onFechar: () => void
  onSalvo?: () => void
}

export default function NovoPacienteModal({ aberto, onFechar, onSalvo }: NovoPacienteModalProps) {
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    if (!aberto) return
    setNome('')
    setTelefone('')
    setErro(null)
  }, [aberto])

  function fechar(): void {
    if (salvando) return
    onFechar()
  }

  async function salvarPaciente(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    setErro(null)

    if (!nome.trim() || !telefone.trim()) {
      setErro('Informe o nome e o telefone do paciente.')
      return
    }

    setSalvando(true)

    try {
      await createPatient(nome.trim(), telefone.trim())
      onSalvo?.()
      onFechar()
    } catch (err) {
      setErro(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível salvar o paciente. Tente novamente.'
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
          <h2 className="text-lg font-semibold text-gray-800">Novo Paciente</h2>

          <button onClick={fechar} className="text-gray-400 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        {erro && (
          <div className="mx-6 mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {erro}
          </div>
        )}

        <form onSubmit={salvarPaciente} className="flex flex-col gap-5 p-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Nome do Paciente</label>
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
              type="tel"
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
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
