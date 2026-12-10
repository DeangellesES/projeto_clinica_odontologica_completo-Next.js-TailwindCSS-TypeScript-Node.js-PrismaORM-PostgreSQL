import type { Appointment, Patient, ServiceStyle } from '@renderer/types/appointment'

const serviceStyles: Record<string, ServiceStyle> = {
  Limpeza: { bg: 'bg-green-200', text: 'text-green-700', emoji: '🟢' },
  Restauração: { bg: 'bg-sky-200', text: 'text-sky-700', emoji: '🔵' },
  Canal: { bg: 'bg-yellow-100', text: 'text-yellow-700', emoji: '🟡' },
  'Canal (Endodontia)': { bg: 'bg-yellow-100', text: 'text-yellow-700', emoji: '🟡' },
  Clareamento: { bg: 'bg-purple-200', text: 'text-purple-700', emoji: '🟣' },
  Consulta: { bg: 'bg-orange-200', text: 'text-orange-700', emoji: '🟠' },
  Avaliação: { bg: 'bg-orange-200', text: 'text-orange-700', emoji: '🟠' },
  Ortodontia: { bg: 'bg-indigo-200', text: 'text-indigo-700', emoji: '🦷' },
  'Lente de Contato': { bg: 'bg-pink-200', text: 'text-pink-700', emoji: '✨' },
  Implante: { bg: 'bg-red-200', text: 'text-red-700', emoji: '🔩' },
  Implantes: { bg: 'bg-red-200', text: 'text-red-700', emoji: '🔩' },
  Prótese: { bg: 'bg-teal-200', text: 'text-teal-700', emoji: '🦷' },
  Periodontia: { bg: 'bg-cyan-200', text: 'text-cyan-700', emoji: '🦷' },
  Extração: { bg: 'bg-rose-200', text: 'text-rose-700', emoji: '🔧' }
}

const defaultStyle: ServiceStyle = {
  bg: 'bg-gray-200',
  text: 'text-gray-700',
  emoji: '⚪'
}

export function getServiceStyle(servico: string): ServiceStyle {
  return serviceStyles[servico] ?? defaultStyle
}

export function parseAppointmentDate(appointment: Appointment): Date {
  const parsed = new Date(appointment.data)
  return Number.isNaN(parsed.getTime()) ? new Date(appointment.createdAt) : parsed
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function startOfWeek(date: Date): Date {
  const start = startOfDay(date)
  start.setDate(start.getDate() - start.getDay())
  return start
}

export function endOfWeek(date: Date): Date {
  const end = startOfDay(date)
  end.setDate(end.getDate() - end.getDay() + 6)
  end.setHours(23, 59, 59, 999)
  return end
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear()
  )
}

export function toDateKey(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-')
}

export function formatDateBR(date: Date): string {
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

export function getRelativeDayLabel(date: Date): string {
  const hoje = startOfDay(new Date())
  const alvo = startOfDay(date)
  const diffDias = Math.round((alvo.getTime() - hoje.getTime()) / 86400000)

  if (diffDias === 0) return 'Hoje'
  if (diffDias === 1) return 'Amanhã'
  if (diffDias === -1) return 'Ontem'
  if (diffDias === 2) return 'Depois de amanhã'
  if (diffDias === -2) return 'Anteontem'

  const semana = alvo.toLocaleDateString('pt-BR', { weekday: 'long' })
  const dia = alvo.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  return `${semana}, ${dia}`
}

export function filterAppointmentsByDate(
  appointments: Appointment[],
  date: Date
): Appointment[] {
  return appointments
    .filter((appointment) => isSameDay(parseAppointmentDate(appointment), date))
    .sort((a, b) => a.hora.localeCompare(b.hora))
}

export function getNextAppointmentTime(
  appointments: Appointment[],
  date: Date,
  now: Date = new Date()
): string {
  const dayAppointments = filterAppointmentsByDate(appointments, date)

  if (dayAppointments.length === 0) return '--:--'

  if (isSameDay(date, now)) {
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`

    const upcoming = dayAppointments.find((appointment) => appointment.hora >= currentTime)
    return upcoming?.hora ?? '--:--'
  }

  return dayAppointments[0].hora
}

export function patientKey(appointment: Appointment): string {
  return appointment.telefone.trim() || appointment.nome.trim().toLowerCase()
}

export function countUpcomingPatients(
  appointments: Appointment[],
  now: Date = new Date()
): number {
  const start = startOfDay(now)
  const patients = new Set<string>()

  for (const appointment of appointments) {
    if (parseAppointmentDate(appointment) >= start) {
      patients.add(patientKey(appointment))
    }
  }

  return patients.size
}

export function countWeekAppointments(appointments: Appointment[], date: Date): number {
  const start = startOfWeek(date)
  const end = endOfWeek(date)

  return appointments.filter((appointment) => {
    const appointmentDate = parseAppointmentDate(appointment)
    return appointmentDate >= start && appointmentDate <= end
  }).length
}

export function countAppointmentsOnDate(appointments: Appointment[], date: Date): number {
  return filterAppointmentsByDate(appointments, date).length
}

export function derivePatients(appointments: Appointment[]): Patient[] {
  const map = new Map<string, Patient>()

  for (const appointment of appointments) {
    const key = patientKey(appointment)
    const visitDate = parseAppointmentDate(appointment)
    const existing = map.get(key)

    if (!existing) {
      map.set(key, {
        name: appointment.nome,
        phone: appointment.telefone,
        lastVisit: visitDate,
        appointmentIds: [appointment.id]
      })
    } else {
      if (!existing.lastVisit || visitDate > existing.lastVisit) {
        existing.lastVisit = visitDate
      }
      existing.appointmentIds.push(appointment.id)
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    const aTime = a.lastVisit?.getTime() ?? 0
    const bTime = b.lastVisit?.getTime() ?? 0
    return bTime - aTime
  })
}

export function countServices(appointments: Appointment[]): Map<string, number> {
  const counts = new Map<string, number>()

  for (const appointment of appointments) {
    counts.set(appointment.servico, (counts.get(appointment.servico) ?? 0) + 1)
  }

  return counts
}

export function getDatesWithAppointments(appointments: Appointment[]): Date[] {
  const seen = new Set<string>()
  const dates: Date[] = []

  for (const appointment of appointments) {
    const date = parseAppointmentDate(appointment)
    const key = toDateKey(date)
    if (!seen.has(key)) {
      seen.add(key)
      dates.push(date)
    }
  }

  return dates
}

export const HORARIOS_DISPONIVEIS = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00'
]

export const SERVICOS = [
  'Avaliação',
  'Limpeza',
  'Restauração',
  'Extração',
  'Canal (Endodontia)',
  'Ortodontia',
  'Implante',
  'Clareamento',
  'Periodontia',
  'Prótese'
]
