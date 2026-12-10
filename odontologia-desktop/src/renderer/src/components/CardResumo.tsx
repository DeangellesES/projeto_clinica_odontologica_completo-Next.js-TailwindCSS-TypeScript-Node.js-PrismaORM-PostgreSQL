
import type { LucideIcon } from 'lucide-react'

interface CardResumoProps {
  titulo: string
  valor: string
  Icone: LucideIcon
  cor: string
}

export default function CardResumo({
  titulo,
  valor,
  Icone,
  cor
}: CardResumoProps) {
  return (
    <div className="flex min-h-[88px] w-full flex-col justify-between rounded-2xl bg-gray-100 p-4">
      <div className="flex items-center gap-2">
        <Icone size={17} className={cor} />
        <span className="text-sm text-gray-500">
          {titulo}
        </span>
      </div>

      <h2 className="text-3xl font-bold leading-none text-black">
        {valor}
      </h2>
    </div>
  )
}
