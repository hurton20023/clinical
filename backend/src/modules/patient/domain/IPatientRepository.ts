import { PatientData } from './Patient';

export interface IPatientRepository {
  findAll(filters?: { type_dossier?: string, search?: string, page?: number, limit?: number }): Promise<{ data: PatientData[], total: number, stats: Record<string, number> }>;
  findById(id: string): Promise<PatientData | null>;
  create(patient: PatientData): Promise<PatientData>;
  update(id: string, patient: PatientData): Promise<PatientData | null>;
  delete(id: string): Promise<boolean>;
}
