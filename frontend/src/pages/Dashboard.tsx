import { defineComponent, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { usePatientsStore } from '../store/patients';
import { TypeDossier } from '../types';
import DashboardLayout from '../components/layouts/DashboardLayout';
import StatCards from '../components/ui/StatCards';
import PatientTable from '../components/ui/PatientTable';

export default defineComponent({
  name: 'Dashboard',
  setup() {
    const patientsStore = usePatientsStore();
    const router = useRouter();

    onMounted(() => {
      patientsStore.fetchPatients();
    });

    const stats = computed(() => {
      return {
        total: patientsStore.total || 0,
        chirurgie: patientsStore.stats[TypeDossier.CHIRURGIE_GENERALE] || 0,
        urgence: patientsStore.stats[TypeDossier.URGENCE] || 0,
        oncologie: patientsStore.stats[TypeDossier.ONCOLOGIE] || 0,
        cardiologie: patientsStore.stats[TypeDossier.CARDIOLOGIE] || 0,
      };
    });

    // Recent patients: top 5 from the store
    const recentPatients = computed(() => {
      return patientsStore.patients.slice(0, 5);
    });

    const handleDeleteClick = async (id: string) => {
      if (window.confirm('Êtes-vous sûr de vouloir supprimer ce dossier ? Cette action est définitive.')) {
        await patientsStore.deletePatient(id);
      }
    };

    return () => (
      <DashboardLayout>
        {/* Stat cards */}
        <StatCards stats={stats.value} />

        {/* Recent Patients */}
        <div class="section-card" style="margin-top: 1.5rem;">
          <div class="section-header">
            <h2 class="section-title">Patients récemment ajoutés</h2>
            <div class="section-controls">
              <button class="btn btn-secondary" onClick={() => router.push('/patients')}>
                Voir tous les patients
              </button>
            </div>
          </div>

          {patientsStore.error && <div style="padding: 1rem 1.5rem;"><div class="alert alert-danger">{patientsStore.error}</div></div>}

          <PatientTable
            patients={recentPatients.value}
            loading={patientsStore.loading}
            onView={(id: string) => router.push(`/patient/${id}`)}
            onEdit={(id: string) => router.push(`/patient/${id}/edit`)}
            onDelete={handleDeleteClick}
          />
        </div>
      </DashboardLayout>
    );
  },
});
