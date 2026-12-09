import { Request, Response } from 'express'
import { prisma } from '../config/database'

function firstQueryString(value: unknown): string {
  if (Array.isArray(value)) return String(value[0] ?? '')
  if (value === undefined || value === null) return ''
  return String(value)
}

export async function create(req: Request, res: Response) {
  const { nome, telefone } = req.body

  const campos = { nome, telefone }
  const faltando = Object.entries(campos)
    .filter(([, v]) => v === undefined || v === null || String(v).trim() === '')
    .map(([k]) => k)

  if (faltando.length > 0) {
    return res.status(400).json({
      error: 'Campos obrigatórios ausentes ou vazios',
      campos: faltando,
    })
  }

  const patient = await prisma.patient.create({
    data: {
      nome: String(nome).trim(),
      telefone: String(telefone).trim(),
    },
  })

  res.status(201).json(patient)
}

export async function list(_req: Request, res: Response) {
  const patients = await prisma.patient.findMany({
    orderBy: { createdAt: 'desc' },
  })
  res.json(patients)
}

export async function update(req: Request, res: Response) {
  const id = firstQueryString(req.params.id)
  const { nome, telefone } = req.body

  const existing = await prisma.patient.findUnique({ where: { id } })
  if (!existing) {
    return res.status(404).json({ error: 'Paciente não encontrado' })
  }

  const patient = await prisma.patient.update({
    where: { id },
    data: {
      ...(nome && { nome: String(nome).trim() }),
      ...(telefone && { telefone: String(telefone).trim() }),
    },
  })

  res.json(patient)
}

export async function remove(req: Request, res: Response) {
  const id = firstQueryString(req.params.id)

  const existing = await prisma.patient.findUnique({ where: { id } })
  if (!existing) {
    return res.status(404).json({ error: 'Paciente não encontrado' })
  }

  await prisma.patient.delete({ where: { id } })
  res.status(204).send()
}
