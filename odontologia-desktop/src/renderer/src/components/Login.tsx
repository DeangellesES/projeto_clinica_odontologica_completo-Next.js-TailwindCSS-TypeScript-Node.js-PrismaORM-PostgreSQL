import { useState } from 'react'
import { Smile, Loader2 } from 'lucide-react'

import { useAuth } from '@renderer/contexts/AuthContext'
import { ApiError } from '@renderer/lib/api'

type Modo = 'login' | 'cadastro'

export default function Login() {
  const { login, register } = useAuth()

  const [modo, setModo] = useState<Modo>('login')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const ehCadastro = modo === 'cadastro'

  async function handleSubmit(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    setErro(null)
    setEnviando(true)

    try {
      if (ehCadastro) {
        await register(nome.trim(), email.trim(), senha, inviteCode.trim())
      } else {
        await login(email.trim(), senha)
      }
    } catch (err) {
      const mensagem =
        err instanceof ApiError
          ? err.message
          : 'Não foi possível concluir a operação. Tente novamente.'
      setErro(mensagem)
    } finally {
      setEnviando(false)
    }
  }

  function alternarModo(): void {
    setModo((atual) => (atual === 'login' ? 'cadastro' : 'login'))
    setErro(null)
  }

  return (
    <div className="flex h-screen w-full items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-xl">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-600">
            <Smile size={26} className="text-white" />
          </div>

          <div>
            <h1 className="text-2xl font-bold leading-none text-gray-800">DentaCare</h1>
            <p className="mt-1 text-xs text-gray-400">Gestão Odontológica</p>
          </div>
        </div>

        <h2 className="mb-1 text-lg font-semibold text-gray-800">
          {ehCadastro ? 'Criar conta' : 'Entrar na conta'}
        </h2>
        <p className="mb-6 text-sm text-gray-500">
          {ehCadastro
            ? 'Cadastre um novo acesso com o código de convite da clínica.'
            : 'Acesse a agenda e os pacientes da clínica.'}
        </p>

        {erro && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {ehCadastro && (
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Nome completo
              </label>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Digite seu nome"
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-emerald-500"
              />
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@clinica.com"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-emerald-500"
            />
          </div>

          {ehCadastro && (
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Código de convite
              </label>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Informe o código da clínica"
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-emerald-500"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
          >
            {enviando && <Loader2 size={16} className="animate-spin" />}
            {ehCadastro ? 'Cadastrar' : 'Entrar'}
          </button>
        </form>

        <button
          type="button"
          onClick={alternarModo}
          className="mt-6 w-full text-center text-sm text-gray-500 transition-colors hover:text-emerald-600"
        >
          {ehCadastro ? 'Já tem uma conta? Entrar' : 'Não tem conta? Cadastre-se'}
        </button>
      </div>
    </div>
  )
}
