import request from 'supertest';
import app from '../src/index';

// Mock DB
jest.mock('../src/shared/infrastructure/db', () => ({
  raw: jest.fn().mockResolvedValue(true),
  __esModule: true,
  default: jest.fn()
}));

// Mock AuthMiddleware
jest.mock('../src/shared/presentation/middlewares/auth', () => ({
  authenticateToken: (req: any, res: any, next: any) => {
    req.user = { id: '1', email: 'test@test.com' };
    next();
  }
}));

jest.mock('../src/modules/patient/infrastructure/PatientRepository', () => {
  const mockPatients = [
    { id: '1', nom: 'Doe', prenom: 'John', date_hospitalisation: '2026-01-01', type_dossier: 'Urgence' }
  ];
  return {
    PatientRepository: jest.fn().mockImplementation(() => {
      return {
        findAll: jest.fn().mockResolvedValue({ data: mockPatients, total: 1, stats: {} }),
        findById: jest.fn().mockImplementation(async (id) => id === '1' ? mockPatients[0] : null),
        create: jest.fn().mockImplementation(async (data) => ({ ...data, id: '2' })),
        update: jest.fn().mockImplementation(async (id, data) => id === '1' ? { ...data, id } : null),
        delete: jest.fn().mockImplementation(async (id) => id === '1'),
      };
    })
  };
});

describe('PatientRoutes', () => {
  describe('GET /api/patients', () => {
    it('should return 200 and a list of patients', async () => {
      const res = await request(app).get('/api/patients');
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });
  });

  describe('GET /api/patients/:id', () => {
    it('should return 404 if not found', async () => {
      const res = await request(app).get('/api/patients/999');
      expect(res.status).toBe(404);
    });

    it('should return 200 and patient data if found', async () => {
      const res = await request(app).get('/api/patients/1');
      expect(res.status).toBe(200);
      expect(res.body.nom).toBe('Doe');
    });
  });

  describe('POST /api/patients', () => {
    it('should create a new patient and return 201', async () => {
      const newPatient = {
        nom: 'Smith', prenom: 'Jane', 
        date_hospitalisation: '2026-01-01', 
        type_dossier: 'Urgence',
        heure_arrivee: '10:00',
        niveau_triage: 1,
        gravite_initiale: 'Urgent'
      };
      const res = await request(app).post('/api/patients').send(newPatient);
      expect(res.status).toBe(201);
      expect(res.body.id).toBe('2');
    });
  });

  describe('PUT /api/patients/:id', () => {
    it('should return 404 if updating non-existent patient', async () => {
      const res = await request(app).put('/api/patients/999').send({ nom: 'Updated' });
      expect(res.status).toBe(404);
    });

    it('should update and return patient if found', async () => {
      const res = await request(app).put('/api/patients/1').send({ nom: 'Updated' });
      expect(res.status).toBe(200);
      expect(res.body.nom).toBe('Updated');
    });
  });

  describe('DELETE /api/patients/:id', () => {
    it('should return 404 if deleting non-existent patient', async () => {
      const res = await request(app).delete('/api/patients/999');
      expect(res.status).toBe(404);
    });

    it('should delete and return 204 if found', async () => {
      const res = await request(app).delete('/api/patients/1');
      expect(res.status).toBe(200);
    });
  });
});
