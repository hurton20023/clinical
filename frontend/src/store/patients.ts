import { defineStore } from 'pinia';
import { ref } from 'vue';
import { Patient } from '../types';
import api from '../api/axios';

export const usePatientsStore = defineStore('patients', () => {
  const patients = ref<Patient[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const total = ref(0);
  const currentPage = ref(1);
  const totalPages = ref(1);
  const limit = ref(10);
  const stats = ref<Record<string, number>>({});

  const fetchPatients = async (typeDossier?: string, search?: string, page: number = 1) => {
    loading.value = true;
    error.value = null;
    try {
      let url = `/patients?page=${page}&limit=${limit.value}&`;
      if (typeDossier) url += `type_dossier=${encodeURIComponent(typeDossier)}&`;
      if (search) url += `search=${encodeURIComponent(search)}`;
      
      const response = await api.get(url);
      patients.value = response.data.data; // new structured response
      total.value = response.data.meta.total;
      currentPage.value = response.data.meta.page;
      totalPages.value = response.data.meta.totalPages;
      stats.value = response.data.meta.stats || {};
    } catch (e: any) {
      error.value = e.response?.data?.error || 'Erreur de chargement';
    } finally {
      loading.value = false;
    }
  };

  const createPatient = async (data: Patient) => {
    loading.value = true;
    error.value = null;
    try {
      await api.post('/patients', data);
      await fetchPatients();
    } catch (e: any) {
      error.value = e.response?.data?.error || 'Erreur de création';
      throw e;
    } finally {
      loading.value = false;
    }
  };

  const updatePatient = async (id: string, data: Patient) => {
    loading.value = true;
    error.value = null;
    try {
      await api.put(`/patients/${id}`, data);
      await fetchPatients();
    } catch (e: any) {
      error.value = e.response?.data?.error || 'Erreur de modification';
      throw e;
    } finally {
      loading.value = false;
    }
  };

  const deletePatient = async (id: string) => {
    loading.value = true;
    error.value = null;
    try {
      await api.delete(`/patients/${id}`);
      await fetchPatients();
    } catch (e: any) {
      error.value = e.response?.data?.error || 'Erreur de suppression';
      throw e;
    } finally {
      loading.value = false;
    }
  };

  const getPatientById = async (id: string): Promise<Patient> => {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get(`/patients/${id}`);
      return response.data;
    } catch (e: any) {
      error.value = e.response?.data?.error || 'Erreur de récupération du patient';
      throw e;
    } finally {
      loading.value = false;
    }
  };

  return { 
    patients, loading, error, 
    total, currentPage, totalPages, limit, stats,
    fetchPatients, getPatientById, createPatient, updatePatient, deletePatient 
  };
});
