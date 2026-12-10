export interface Appointment {
  id: string
  servico: string
  dentista: string
  data: string
  hora: string
  nome: string
  telefone: string
  createdAt: string
}

export interface Patient {
  name: string
  phone: string
  lastVisit: Date | null
  appointmentIds: string[]
}

export interface PatientRecord {
  id: string
  nome: string
  telefone: string
  createdAt: string
}

export interface User {
  id: string
  nome: string
  email: string
  role: string
}

export interface ServiceStyle {
  bg: string
  text: string
  emoji: string
}

export interface Disponibilidade {
  data: string
  horariosDisponiveis: string[]
  horariosOcupados: string[]
}

export type AppointmentPayload = Pick<
  Appointment,
  'servico' | 'dentista' | 'data' | 'hora' | 'nome' | 'telefone'
>
