import { Router } from 'express';
import { PatientController } from './PatientController';
import { authenticateToken } from '../../../shared/presentation/middlewares/auth';
import { validateRequest } from '../../../shared/presentation/middlewares/validateRequest';
import { CreatePatientSchema, UpdatePatientSchema } from './dtos/patient.dto';

const router = Router();
const patientController = new PatientController();

// Toutes les routes patients sont protégées
router.use(authenticateToken);

router.get('/', patientController.getAllPatients.bind(patientController));
router.get('/:id', patientController.getPatientById.bind(patientController));
router.post('/', validateRequest(CreatePatientSchema), patientController.createPatient.bind(patientController));
router.put('/:id', validateRequest(UpdatePatientSchema), patientController.updatePatient.bind(patientController));
router.delete('/:id', patientController.deletePatient.bind(patientController));

export default router;
