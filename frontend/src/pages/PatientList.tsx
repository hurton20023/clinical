import { defineComponent, computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { usePatientsStore } from '../store/patients';
import { TypeDossier } from '../types';
import DashboardLayout from '../components/layouts/DashboardLayout';
import PatientTable from '../components/ui/PatientTable';

export default defineComponent({
  name: 'PatientList',
  setup() {
    const patientsStore = usePatientsStore();
    const router = useRouter();

    const search = ref('');
    const selectedType = ref('');
    
    // Modal & Toast states
    const deleteModalOpen = ref(false);
    const patientToDelete = ref<string | null>(null);
    const toastMessage = ref('');
    const toastType = ref<'success' | 'error'>('success');

    onMounted(() => {
      patientsStore.fetchPatients();
    });

    const handleSearch = () => {
      patientsStore.fetchPatients(selectedType.value, search.value, 1);
    };

    const handlePageChange = (newPage: number) => {
      if (newPage >= 1 && newPage <= patientsStore.totalPages) {
        patientsStore.fetchPatients(selectedType.value, search.value, newPage);
      }
    };

    const handleDeleteClick = (id: string) => {
      patientToDelete.value = id;
      deleteModalOpen.value = true;
    };

    const confirmDelete = async () => {
      if (patientToDelete.value) {
        try {
          await patientsStore.deletePatient(patientToDelete.value);
          toastMessage.value = 'Dossier patient supprimé avec succès.';
          toastType.value = 'success';
        } catch (e) {
          toastMessage.value = 'Erreur lors de la suppression du dossier.';
          toastType.value = 'error';
        }
        setTimeout(() => { toastMessage.value = ''; }, 3000);
      }
      deleteModalOpen.value = false;
      patientToDelete.value = null;
    };

    const cancelDelete = () => {
      deleteModalOpen.value = false;
      patientToDelete.value = null;
    };

    const FilterIcon = () => (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
      </svg>
    );

    const SearchIcon = () => (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
    );

    return () => {
      const { total, currentPage, totalPages, limit, patients, loading, error } = patientsStore;
      const startIndex = (currentPage - 1) * limit + 1;
      const endIndex = Math.min(currentPage * limit, total);
      
      return (
      <DashboardLayout>
        {/* Patient table section */}
        <div class="section-card">
          <div class="section-header">
            <h2 class="section-title">Liste des patients</h2>

            <div class="section-controls">
              {/* Search */}
              <div class="input-icon-wrap">
                <span class="input-icon"><SearchIcon /></span>
                <input
                  id="patient-search"
                  type="text"
                  class="form-control"
                  placeholder="Rechercher un patient..."
                  style="width: 220px;"
                  value={search.value}
                  onInput={(e: any) => {
                    search.value = e.target.value;
                    handleSearch();
                  }}
                />
              </div>

              {/* Filter */}
              <div class="select-wrap">
                <select
                  id="patient-filter"
                  class="form-control"
                  value={selectedType.value}
                  onChange={(e: any) => {
                    selectedType.value = e.target.value;
                    handleSearch();
                  }}
                >
                  <option value="">Tous les services</option>
                  {Object.values(TypeDossier).map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              {/* Add button */}
              <button
                id="add-patient-btn"
                class="btn btn-primary"
                onClick={() => router.push('/patient/new')}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Ajouter un patient
              </button>
            </div>
          </div>

          {error && <div style="padding: 1rem 1.5rem;"><div class="alert alert-danger">{error}</div></div>}

          {/* Table */}
          <PatientTable
            patients={patients}
            loading={loading}
            onView={(id: string) => router.push(`/patient/${id}`)}
            onEdit={(id: string) => router.push(`/patient/${id}/edit`)}
            onDelete={handleDeleteClick}
          />

          {/* Pagination info */}
          {!loading && total > 0 && (
            <div class="pagination">
              <span>Affichage de {startIndex} à {endIndex} sur {total} patients</span>
              <div class="pagination-pages">
                <button 
                  class="page-btn" 
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  style={currentPage === 1 ? 'opacity: 0.5; cursor: not-allowed;' : ''}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
                </button>
                <span style="font-size: 0.875rem; font-weight: 500; margin: 0 0.5rem;">
                  Page {currentPage} sur {totalPages}
                </span>
                <button 
                  class="page-btn"
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                  style={currentPage === totalPages ? 'opacity: 0.5; cursor: not-allowed;' : ''}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Delete Confirmation Modal */}
        {deleteModalOpen.value && (
          <div class="modal-overlay">
            <div class="modal-content" style="max-width: 400px; margin: 15vh auto; background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1);">
              <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 1rem; color: #ef4444;">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
              </div>
              <h3 style="margin-top: 0; color: #1e293b; text-align: center; font-size: 1.25rem;">Confirmer la suppression</h3>
              <p style="color: #64748b; text-align: center; margin-bottom: 1.5rem; line-height: 1.5;">
                Êtes-vous sûr de vouloir supprimer ce dossier patient ? Cette action est définitive et irréversible.
              </p>
              <div style="display: flex; gap: 1rem;">
                <button class="btn btn-secondary" onClick={cancelDelete} style="flex: 1; justify-content: center;">Annuler</button>
                <button class="btn btn-danger" onClick={confirmDelete} style="flex: 1; justify-content: center;">Supprimer</button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {toastMessage.value && (
          <div class={`toast-notification ${toastType.value}`}>
            {toastType.value === 'success' ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
            )}
            {toastMessage.value}
          </div>
        )}
      </DashboardLayout>
    );
    };
  },
});
