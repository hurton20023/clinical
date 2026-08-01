import { PatientService } from '../src/modules/patient/application/PatientService';
import { IPatientRepository } from '../src/modules/patient/domain/IPatientRepository';
import { PatientData } from '../src/modules/patient/domain/Patient';

describe('PatientService', () => {
  let patientService: PatientService;
  let mockPatientRepository: jest.Mocked<IPatientRepository>;

  beforeEach(() => {
    mockPatientRepository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    patientService = new PatientService(mockPatientRepository);
    jest.clearAllMocks();
  });

  const mockPatient: PatientData = {
    id: '1',
    nom: 'Doe',
    prenom: 'John',
    date_hospitalisation: '2026-01-01',
    type_dossier: 'Urgence' as any
  };

  it('should get all patients', async () => {
    mockPatientRepository.findAll.mockResolvedValue({
      data: [mockPatient],
      total: 1,
      stats: { Urgence: 1 }
    });

    const result = await patientService.getAllPatients();

    expect(result.data).toHaveLength(1);
    expect(result.total).toBe(1);
    expect(mockPatientRepository.findAll).toHaveBeenCalledWith(undefined);
  });

  it('should get a patient by id', async () => {
    mockPatientRepository.findById.mockResolvedValue(mockPatient);

    const result = await patientService.getPatientById('1');

    expect(result).toEqual(mockPatient);
    expect(mockPatientRepository.findById).toHaveBeenCalledWith('1');
  });

  it('should create a patient', async () => {
    mockPatientRepository.create.mockResolvedValue(mockPatient);

    const result = await patientService.createPatient(mockPatient);

    expect(result).toEqual(mockPatient);
    expect(mockPatientRepository.create).toHaveBeenCalledWith(mockPatient);
  });

  it('should update a patient', async () => {
    mockPatientRepository.update.mockResolvedValue({ ...mockPatient, nom: 'Doe Updated' });

    const result = await patientService.updatePatient('1', { ...mockPatient, nom: 'Doe Updated' });

    expect(result?.nom).toBe('Doe Updated');
    expect(mockPatientRepository.update).toHaveBeenCalledWith('1', { ...mockPatient, nom: 'Doe Updated' });
  });

  it('should delete a patient', async () => {
    mockPatientRepository.delete.mockResolvedValue(true);

    const result = await patientService.deletePatient('1');

    expect(result).toBe(true);
    expect(mockPatientRepository.delete).toHaveBeenCalledWith('1');
  });
});
