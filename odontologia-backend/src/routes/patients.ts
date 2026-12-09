import { Router } from 'express'
import * as patientController from '../controllers/patients.controller'

const router = Router()

router.post('/', patientController.create)
router.get('/', patientController.list)
router.put('/:id', patientController.update)
router.delete('/:id', patientController.remove)

export { router as patientsRouter }
