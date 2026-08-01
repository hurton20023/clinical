import { defineComponent, computed, onMounted } from 'vue';
import { usePatientsStore } from '../store/patients';
import { TypeDossier } from '../types';
import DashboardLayout from '../components/layouts/DashboardLayout';
import StatCards from '../components/ui/StatCards';

export default defineComponent({
  name: 'Statistics',
  setup() {
    const patientsStore = usePatientsStore();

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

    return () => (
      <DashboardLayout>
        <div class="section-card">
          <div class="section-header" style="margin-bottom: 2rem;">
            <h2 class="section-title">Aperçu Global</h2>
          </div>
          <StatCards stats={stats.value} />
        </div>
        
        {/* Placeholder for more detailed charts in the future */}
        <div class="section-card" style="margin-top: 1.5rem; text-align: center; padding: 4rem 2rem;">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--color-text-muted); margin-bottom: 1rem;">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
            <line x1="12" y1="22.08" x2="12" y2="12"></line>
          </svg>
          <h3 style="color: var(--color-text-primary); margin-bottom: 0.5rem;">Graphiques détaillés à venir</h3>
          <p style="color: var(--color-text-muted); font-size: 0.875rem;">Cette section accueillera prochainement des graphiques d'évolution et d'analyse.</p>
        </div>
      </DashboardLayout>
    );
  }
});
