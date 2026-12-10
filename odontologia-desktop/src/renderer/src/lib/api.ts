import type {
  Appointment,
  AppointmentPayload,
  Disponibilidade,
  PatientRecord,
  User
} from '@renderer/types/appointment'

export const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ??
  'http://localhost:3333'

const TOKEN_KEY = 'dentacare:token'
const USER_KEY = 'dentacare:user'

export const UNAUTHORIZED_EVENT = 'dentacare:unauthorized'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function getStoredUser(): User | null {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw) as User
  } catch {
    localStorage.removeItem(USER_KEY)
    return null
  }
}

export function saveSession(user: User, token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const token = getToken()
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  } catch {
    throw new ApiError('Não foi possível conectar à API. Verifique se o servidor está rodando.', 0)
  }

  if (response.status === 401) {
    clearSession()
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
  }

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  let data: unknown = null

  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    const message =
      isRecord(data) && typeof data.error === 'string'
        ? data.error
        : `Erro ${response.status} ao processar a requisição`

    throw new ApiError(message, response.status)
  }

  return data as T
}

interface AuthResponse {
  user: User
  token: string
}

export async function login(email: string, senha: string): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, senha })
  })
}

export async function register(
  nome: string,
  email: string,
  senha: string,
  inviteCode: string
): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ nome, email, senha, inviteCode })
  })
}

export async function fetchAppointments(): Promise<Appointment[]> {
  return request<Appointment[]>('/appointments/servico')
}

export async function createAppointment(payload: AppointmentPayload): Promise<Appointment> {
  return request<Appointment>('/appointments/servico', {
    method: 'POST',
    body: JSON.stringify(payload)
  })
}

export async function updateAppointment(
  id: string,
  payload: Partial<AppointmentPayload>
): Promise<Appointment> {
  return request<Appointment>(`/appointments/servico/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  })
}

export async function deleteAppointment(id: string): Promise<void> {
  await request<void>(`/appointments/servico/${id}`, { method: 'DELETE' })
}

export async function fetchDisponibilidade(data: string): Promise<Disponibilidade> {
  return request<Disponibilidade>(`/appointments/disponibilidade?data=${encodeURIComponent(data)}`)
}

export async function fetchPatients(): Promise<PatientRecord[]> {
  return request<PatientRecord[]>('/patients')
}

export async function createPatient(nome: string, telefone: string): Promise<PatientRecord> {
  return request<PatientRecord>('/patients', {
    method: 'POST',
    body: JSON.stringify({ nome, telefone })
  })
}

export async function updatePatient(
  id: string,
  payload: { nome?: string; telefone?: string }
): Promise<PatientRecord> {
  return request<PatientRecord>(`/patients/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  })
}

export async function deletePatient(id: string): Promise<void> {
  await request<void>(`/patients/${id}`, { method: 'DELETE' })
}
