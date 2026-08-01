import { Response } from 'express';
import { PatientService } from '../application/PatientService';
import { PatientRepository } from '../infrastructure/PatientRepository';
import { AuthRequest } from '../../../shared/presentation/middlewares/auth';
import { PatientData } from '../domain/Patient';

// Manual Dependency Injection
const patientRepository = new PatientRepository();
const patientService = new PatientService(patientRepository);

export class PatientController {
  async getAllPatients(req: AuthRequest, res: Response): Promise<void> {
    try {
      const type_dossier = req.query.type_dossier as string;
      const search = req.query.search as string;
      const page = req.query.page ? parseInt(req.query.page as string) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

      const { data, total, stats } = await patientService.getAllPatients({ type_dossier, search, page, limit });
      
      res.json({
        data,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
          stats
        }
      });
    } catch (error) {
      console.error('Error fetching patients:', error);
      res.status(500).json({ error: 'Erreur lors de la récupération des patients' });
    }
  }

  async getPatientById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const id = req.params.id as string;
      const patient = await patientService.getPatientById(id);

      if (!patient) {
        res.status(404).json({ error: 'Patient non trouvé' });
        return;
      }

      res.json(patient);
    } catch (error) {
      console.error('Error fetching patient:', error);
      res.status(500).json({ error: 'Erreur lors de la récupération du patient' });
    }
  }

  async createPatient(req: AuthRequest, res: Response): Promise<void> {
    try {
      const data: PatientData = req.body;
      const patient = await patientService.createPatient(data);
      res.status(201).json(patient);
    } catch (error) {
      console.error('Error creating patient:', error);
      res.status(500).json({ error: 'Erreur lors de la création du dossier patient' });
    }
  }

  async updatePatient(req: AuthRequest, res: Response): Promise<void> {
    try {
      const id = req.params.id as string;
      const data: PatientData = req.body;
      
      const patient = await patientService.updatePatient(id, data);
      
      if (!patient) {
        res.status(404).json({ error: 'Patient non trouvé' });
        return;
      }

      res.json(patient);
    } catch (error) {
      console.error('Error updating patient:', error);
      res.status(500).json({ error: 'Erreur lors de la modification du dossier patient' });
    }
  }

  async deletePatient(req: AuthRequest, res: Response): Promise<void> {
    try {
      const id = req.params.id as string;
      const success = await patientService.deletePatient(id);

      if (!success) {
        res.status(404).json({ error: 'Patient non trouvé' });
        return;
      }

      res.json({ message: 'Patient supprimé avec succès' });
    } catch (error) {
      console.error('Error deleting patient:', error);
      res.status(500).json({ error: 'Erreur lors de la suppression du dossier patient' });
    }
  }
}
