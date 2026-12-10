
import { useState } from 'react'
import { Plus } from 'lucide-react'

import NovoAgendamentoModal from './NovoAgendamentoModal'

interface HeaderProps {
  titulo: string
}

export default function Header({ titulo }: HeaderProps) {
  const [modalAberto, setModalAberto] = useState(false)

  const dataAtual = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  return (
    <>
      <header className="h-[76px] min-h-[76px] box-border shrink-0 flex items-center justify-between px-6 bg-white border-b border-gray-300">

        <div>
          <h1 className="text-2xl font-bold text-black leading-none">
            {titulo}
          </h1>

          <p className="text-xs text-gray-500 mt-1">
            {dataAtual}
          </p>
        </div>

        <button
          onClick={() => setModalAberto(true)}
          className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors"
        >
          <Plus size={19} strokeWidth={2.5} />
          Novo Agendamento
        </button>

      </header>

      <NovoAgendamentoModal
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
      />
    </>
  )
}
