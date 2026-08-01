import { IPatientRepository } from '../domain/IPatientRepository';
import { PatientData } from '../domain/Patient';

export class PatientService {
  constructor(private patientRepository: IPatientRepository) {}

  async getAllPatients(filters?: { type_dossier?: string, search?: string, page?: number, limit?: number }): Promise<{ data: PatientData[], total: number, stats: Record<string, number> }> {
    return await this.patientRepository.findAll(filters);
  }

  async getPatientById(id: string): Promise<PatientData | null> {
    return await this.patientRepository.findById(id);
  }

  async createPatient(data: PatientData): Promise<PatientData> {
    return await this.patientRepository.create(data);
  }

  async updatePatient(id: string, data: PatientData): Promise<PatientData | null> {
    return await this.patientRepository.update(id, data);
  }

  async deletePatient(id: string): Promise<boolean> {
    return await this.patientRepository.delete(id);
  }
}
