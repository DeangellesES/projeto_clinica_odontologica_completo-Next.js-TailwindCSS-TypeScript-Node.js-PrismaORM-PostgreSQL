
import {
    LayoutDashboard,
    CalendarDays,
    Users,
    LogOut,
    Smile
} from 'lucide-react'

import { useAuth } from '@renderer/contexts/AuthContext'

type Pagina = 'dashboard' | 'agenda' | 'pacientes'

interface SidebarProps {
    paginaAtiva: Pagina
    onNavegar: (pagina: Pagina) => void
}

function iniciais(nome: string): string {
    return nome
        .split(' ')
        .filter(Boolean)
        .map((parte) => parte[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
}

export default function Sidebar({
    paginaAtiva,
    onNavegar
}: SidebarProps) {
    const { user, logout } = useAuth()

    const nomeUsuario = user?.nome ?? 'Usuário'
    const perfil = user?.role
        ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
        : 'Dentista'

    const menu = [
        {
            nome: 'Dashboard',
            pagina: 'dashboard' as Pagina,
            Icone: LayoutDashboard
        },
        {
            nome: 'Agenda',
            pagina: 'agenda' as Pagina,
            Icone: CalendarDays
        },
        {
            nome: 'Pacientes',
            pagina: 'pacientes' as Pagina,
            Icone: Users
        }
    ]

    return (
        <aside className="w-[268px] min-w-[268px] h-screen bg-white border-r border-gray-300 flex flex-col">

            {/* Logo */}
            <div className="h-[76px] min-h-[76px] box-border flex items-center gap-3 px-5 border-b border-gray-300 shrink-0">

                <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center">
                    <Smile size={23} className="text-white" />
                </div>

                <div>
                    <h1 className="text-xl font-bold text-gray-800">
                        DentaCare
                    </h1>

                    <p className="text-xs text-gray-400">
                        Gestão Odontológica
                    </p>
                </div>

            </div>

            {/* Menu */}
            <nav className="flex-1 px-4 mt-5">

                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-4">
                    Menu principal
                </p>

                <div className="flex flex-col gap-2">

                    {menu.map(({ nome, pagina, Icone }) => (

                        <button
                            key={pagina}
                            onClick={() => onNavegar(pagina)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${paginaAtiva === pagina
                                    ? 'bg-green-50 text-green-700 font-semibold'
                                    : 'text-gray-500 hover:bg-gray-50 hover:text-green-700'
                                }`}
                        >
                            <Icone size={19} />
                            {nome}
                        </button>

                    ))}

                </div>

            </nav>

            {/* Usuário */}
            <div className="border-t border-gray-300 p-5 mt-auto">

                <div className="flex items-center gap-3 mb-4">

                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold">
                        {iniciais(nomeUsuario)}
                    </div>

                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800">
                            {nomeUsuario}
                        </p>

                        <p className="text-xs text-gray-400">
                            {perfil}
                        </p>
                    </div>

                </div>

                <button
                    onClick={logout}
                    className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors text-sm"
                >
                    <LogOut size={18} />
                    Sair da conta
                </button>

            </div>

        </aside>
    )
}
