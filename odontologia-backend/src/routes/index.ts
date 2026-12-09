import { Router } from 'express'
import { appointmentsRouter } from './appointments'
import { patientsRouter } from './patients'
import { authRouter } from './auth'
import { authenticate } from '../middlewares/auth'
import * as appointmentController from '../controllers/appointments.controller'

const router = Router()

router.use('/auth', authRouter)
router.get('/appointments/disponibilidade', appointmentController.disponibilidade)
router.post('/appointments/servico', appointmentController.create)
router.use('/appointments', authenticate, appointmentsRouter)
router.use('/patients', authenticate, patientsRouter)

export { router }
