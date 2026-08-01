import { setActivePinia, createPinia } from 'pinia';
import { usePatientsStore } from '../src/store/patients';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import api from '../src/api/axios';

vi.mock('../src/api/axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  }
}));

describe('Patients Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  it('should initialize with empty patients list', () => {
    const patientsStore = usePatientsStore();
    expect(patientsStore.patients).toEqual([]);
    expect(patientsStore.loading).toBe(false);
    expect(patientsStore.error).toBeNull();
  });

  it('should fetch patients and update state', async () => {
    const patientsStore = usePatientsStore();
    const mockData = { data: [{ id: '1', nom: 'Doe' }], meta: { total: 1, page: 1, totalPages: 1, stats: {} } };
    (api.get as any).mockResolvedValue({ data: mockData });

    await patientsStore.fetchPatients();

    expect(patientsStore.loading).toBe(false);
    expect(patientsStore.patients).toEqual([{ id: '1', nom: 'Doe' }]);
    expect(patientsStore.total).toBe(1);
    expect(patientsStore.error).toBeNull();
  });

  it('should set error state on fetch failure', async () => {
    const patientsStore = usePatientsStore();
    (api.get as any).mockRejectedValue(new Error('Network Error'));

    await patientsStore.fetchPatients();

    expect(patientsStore.loading).toBe(false);
    expect(patientsStore.error).toBe('Erreur de chargement');
  });

  it('should get a patient by id', async () => {
    const patientsStore = usePatientsStore();
    (api.get as any).mockResolvedValue({ data: { id: '1', nom: 'Doe' } });

    const patient = await patientsStore.getPatientById('1');

    expect(patient).toEqual({ id: '1', nom: 'Doe' });
  });
});
