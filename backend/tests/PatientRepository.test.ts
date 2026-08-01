import { PatientRepository } from '../src/modules/patient/infrastructure/PatientRepository';
import db from '../src/shared/infrastructure/db';

jest.mock('../src/shared/infrastructure/db', () => {
  const mockQueryBuilder = {
    select: jest.fn().mockReturnThis(),
    from: jest.fn().mockReturnThis(),
    leftJoin: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    orWhere: jest.fn().mockReturnThis(),
    whereILike: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    offset: jest.fn().mockReturnThis(),
    first: jest.fn(),
    insert: jest.fn().mockReturnThis(),
    returning: jest.fn(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn(),
    count: jest.fn().mockReturnThis(),
    groupBy: jest.fn(),
  };

  const mKnex: any = jest.fn(() => mockQueryBuilder);
  mKnex.commit = jest.fn();
  mKnex.rollback = jest.fn();
  mKnex.transaction = jest.fn().mockResolvedValue(mKnex);
  mKnex.fn = { now: jest.fn() };
  return {
    __esModule: true,
    default: mKnex
  };
});

describe('PatientRepository', () => {
  let repository: PatientRepository;
  let qb: any;

  beforeEach(() => {
    repository = new PatientRepository();
    qb = (db as any)();
    jest.clearAllMocks();
    (db as any).commit.mockClear();
    (db as any).rollback.mockClear();
  });

  describe('findById', () => {
    it('should return null if not found', async () => {
      qb.first.mockResolvedValueOnce(undefined);
      const res = await repository.findById('1');
      expect(res).toBeNull();
    });

    it('should return patient with specific dossier details', async () => {
      qb.first
        .mockResolvedValueOnce({ id: '1', type_dossier: 'Urgence' }) // from patients
        .mockResolvedValueOnce({ heure_arrivee: '10:00' }); // from urgence_details

      const res = await repository.findById('1');
      expect(res).toEqual({ id: '1', type_dossier: 'Urgence', heure_arrivee: '10:00' });
    });
  });

  describe('delete', () => {
    it('should delete and return true if successful', async () => {
      qb.delete.mockResolvedValueOnce(1);
      const res = await repository.delete('1');
      expect(res).toBe(true);
    });

    it('should return false if nothing deleted', async () => {
      qb.delete.mockResolvedValueOnce(0);
      const res = await repository.delete('1');
      expect(res).toBe(false);
    });
  });

  describe('findAll', () => {
    it('should return all patients', async () => {
      qb.offset.mockResolvedValueOnce([{ id: '1' }]);
      qb.first.mockResolvedValueOnce({ total: '1' });
      qb.groupBy.mockResolvedValueOnce([{ type_dossier: 'Urgence', count: '1' }]);
      const res = await repository.findAll();
      expect(res.data).toEqual([{ id: '1' }]);
    });

    it('should apply type_dossier filter', async () => {
      qb.offset.mockResolvedValueOnce([{ id: '2' }]);
      qb.first.mockResolvedValueOnce({ total: '1' });
      qb.groupBy.mockResolvedValueOnce([]);
      await repository.findAll({ type_dossier: 'Urgence' });
      expect(qb.where).toHaveBeenCalledWith('type_dossier', 'Urgence');
    });

    it('should apply search filter', async () => {
      qb.offset.mockResolvedValueOnce([{ id: '3' }]);
      qb.first.mockResolvedValueOnce({ total: '1' });
      qb.groupBy.mockResolvedValueOnce([]);
      
      // Mock the function passed to where for the search logic
      const whereCb = jest.fn(function(this: any) {
        this.where = jest.fn().mockReturnThis();
        this.orWhere = jest.fn().mockReturnThis();
      });
      qb.where.mockImplementationOnce(function(this: any, arg1: any, arg2?: any) {
        if (typeof arg1 === 'function') {
          arg1.call(this);
        }
        return this;
      });
      
      await repository.findAll({ search: 'Doe' });
      expect(qb.where).toHaveBeenCalled();
    });
  });

  describe('create', () => {
    it('should create patient', async () => {
      const mockPatient = { 
        id: '1', 
        nom: 'Doe', 
        prenom: 'John',
        date_hospitalisation: '2026-01-01',
        type_dossier: 'Urgence' as any, 
        heure_arrivee: '10:00' 
      };
      qb.returning.mockResolvedValueOnce([{ id: '1' }]);
      const res = await repository.create(mockPatient);
      expect(res).toEqual({ id: '1' });
    });

    it('should rollback transaction on create error', async () => {
      qb.returning.mockRejectedValueOnce(new Error('Insert failed'));
      await expect(repository.create({} as any)).rejects.toThrow('Insert failed');
      expect((db as any).rollback).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update patient and return updated data', async () => {
      const mockPatient = {
        nom: 'Doe',
        prenom: 'John',
        date_hospitalisation: '2026-01-01',
        type_dossier: 'Urgence' as any,
        heure_arrivee: '10:00'
      };
      
      // Mock finding existing patient
      qb.first.mockResolvedValueOnce({ id: '1', type_dossier: 'Urgence' });
      // Mock updating patient record
      qb.returning.mockResolvedValueOnce([{ id: '1', nom: 'Doe' }]);
      
      const res = await repository.update('1', mockPatient);
      expect(res).toEqual({ id: '1', nom: 'Doe' });
    });

    it('should return null if patient does not exist', async () => {
      qb.first.mockResolvedValueOnce(undefined);
      const res = await repository.update('1', {} as any);
      expect(res).toBeNull();
      expect((db as any).rollback).toHaveBeenCalled();
    });

    it('should rollback transaction on error', async () => {
      qb.first.mockRejectedValueOnce(new Error('DB Error'));
      await expect(repository.update('1', {} as any)).rejects.toThrow('DB Error');
      expect((db as any).rollback).toHaveBeenCalled();
    });
  });
});
