import { defineComponent, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { usePatientsStore } from '../store/patients';
import { Patient, TypeDossier } from '../types';
import DashboardLayout from '../components/layouts/DashboardLayout';

export default defineComponent({
  name: 'PatientDetail',
  setup() {
    const route = useRoute();
    const router = useRouter();
    const patientsStore = usePatientsStore();
    
    const patient = ref<Patient | null>(null);
    const loading = ref(true);
    const error = ref<string | null>(null);

    onMounted(async () => {
      const id = route.params.id as string;
      try {
        patient.value = await patientsStore.getPatientById(id);
      } catch (e: any) {
        error.value = 'Impossible de charger les détails du patient.';
      } finally {
        loading.value = false;
      }
    });

    const formatDate = (d?: string) => {
      if (!d) return 'N/A';
      try { return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }); }
      catch { return d; }
    };

    const formatTime = (d?: string) => {
      if (!d) return 'N/A';
      try { return new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute:'2-digit' }); }
      catch { return d; }
    };

    const getInitials = (nom: string, prenom: string) => {
      return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();
    };

    const getAvatarColor = (name: string) => {
      const colors = ['#2563eb', '#c2410c', '#7e22ce', '#be123c', '#0d9488', '#4338ca'];
      let hash = 0;
      for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
      return colors[Math.abs(hash) % colors.length];
    };

    const badgeClass = (type?: TypeDossier) => {
      switch (type) {
        case TypeDossier.CHIRURGIE_GENERALE: return 'badge badge-chirurgie';
        case TypeDossier.URGENCE:            return 'badge badge-urgence';
        case TypeDossier.ONCOLOGIE:          return 'badge badge-oncologie';
        case TypeDossier.CARDIOLOGIE:        return 'badge badge-cardiologie';
        default:                             return 'badge';
      }
    };

    return () => (
      <DashboardLayout>
        <div class="section-card" style="max-width: 800px; margin: 0 auto; margin-top: 2rem; padding: 2.5rem;">
          <div class="section-header" style="border-bottom: 1px solid var(--color-border); padding-bottom: 1.5rem; margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center;">
            <button class="btn btn-secondary" onClick={() => router.push('/patients')} style="margin-right: 1rem;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              Retour
            </button>
            <h2 class="section-title">Détails du Patient</h2>
            <div class="section-controls">
              {patient.value && (
                <button
                  class="btn btn-primary"
                  onClick={() => router.push(`/patient/${patient.value!.id}/edit`)}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                  Modifier
                </button>
              )}
            </div>
          </div>

          {loading.value ? (
            <div style="text-align: center; padding: 3rem;">
              <span class="spinner" style="width: 2rem; height: 2rem; border-width: 3px;"></span>
              <p style="margin-top: 1rem; color: var(--color-text-muted);">Chargement des informations...</p>
            </div>
          ) : error.value ? (
            <div class="alert alert-danger">{error.value}</div>
          ) : patient.value ? (
            <div style="display: grid; gap: 2rem;">
              {/* Header Profile */}
              <div style="display: flex; align-items: center; gap: 1.5rem; margin-bottom: 2rem;">
                <div 
                  style={`width: 80px; height: 80px; border-radius: 50%; color: white; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: 600; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); background-color: ${getAvatarColor(patient.value.nom + patient.value.prenom)}`}
                >
                  {getInitials(patient.value.nom, patient.value.prenom)}
                </div>
                <div>
                  <h3 style="margin: 0; font-size: 1.25rem; color: var(--color-text-primary);">
                    {patient.value.prenom} {patient.value.nom}
                  </h3>
                  <p style="margin: 0.25rem 0 0; color: var(--color-text-muted); font-size: 0.875rem;">
                    ID: {patient.value.id}
                  </p>
                  <span
                    class={badgeClass(patient.value.type_dossier)}
                    style="margin-top: 0.5rem; display: inline-block;"
                  >
                    {patient.value.type_dossier}
                  </span>
                </div>
              </div>

              {/* General Info */}
              <div style="display: flex; flex-direction: column; gap: 1rem;">
                <h3 style="margin-top: 0; margin-bottom: 0.5rem; font-size: 1rem; color: var(--color-text-primary);">
                  Informations Générales
                </h3>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                  <div class="form-group">
                    <label class="form-label">Date d'hospitalisation</label>
                    <div class="form-control" style="background-color: var(--color-bg-alt); display: flex; align-items: center;">
                      {formatDate(patient.value.date_hospitalisation)}
                    </div>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Service actuel</label>
                    <div class="form-control" style="background-color: var(--color-bg-alt); display: flex; align-items: center;">
                      {patient.value.type_dossier}
                    </div>
                  </div>
                </div>
              </div>

              {/* Specific Info based on dossier type */}
              {patient.value.type_dossier === TypeDossier.URGENCE && (
                <div style="display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem;">
                  <h3 style="margin: 0 0 0.5rem 0; font-size: 1rem; color: var(--color-text-primary);">
                    Détails Urgence
                  </h3>
                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                    <div class="form-group">
                      <label class="form-label">Heure d'arrivée</label>
                      <div class="form-control" style="background-color: var(--color-bg-alt); display: flex; align-items: center;">
                        {formatTime(patient.value.heure_arrivee)}
                      </div>
                    </div>
                    <div class="form-group">
                      <label class="form-label">Niveau de triage</label>
                      <div class="form-control" style="background-color: var(--color-bg-alt); display: flex; align-items: center; gap: 0.5rem;">
                        <span style={{ 
                          display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%',
                          backgroundColor: patient.value.niveau_triage! <= 2 ? '#ef4444' : patient.value.niveau_triage! <= 3 ? '#f59e0b' : '#22c55e'
                        }}></span>
                        Niveau {patient.value.niveau_triage}
                      </div>
                    </div>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Gravité initiale</label>
                    <div class="form-control" style="background-color: var(--color-bg-alt); display: flex; align-items: center;">
                      {patient.value.gravite_initiale}
                    </div>
                  </div>
                </div>
              )}

              {patient.value.type_dossier === TypeDossier.ONCOLOGIE && (
                <div style="display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem;">
                  <h3 style="margin: 0 0 0.5rem 0; font-size: 1rem; color: var(--color-text-primary);">
                    Détails Oncologie
                  </h3>
                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                    <div class="form-group">
                      <label class="form-label">Type de tumeur</label>
                      <div class="form-control" style="background-color: var(--color-bg-alt); display: flex; align-items: center;">
                        {patient.value.type_tumeur}
                      </div>
                    </div>
                    <div class="form-group">
                      <label class="form-label">Stade</label>
                      <div class="form-control" style="background-color: var(--color-bg-alt); display: flex; align-items: center;">
                        <span style="padding: 0.25rem 0.5rem; background: #fee2e2; color: #991b1b; border-radius: 4px; font-weight: 500;">
                          Stade {patient.value.stade}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Traitement en cours</label>
                    <div class="form-control" style="background-color: var(--color-bg-alt); display: flex; align-items: center;">
                      {patient.value.traitement_en_cours}
                    </div>
                  </div>
                </div>
              )}

              {patient.value.type_dossier === TypeDossier.CARDIOLOGIE && (
                <div style="display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem;">
                  <h3 style="margin: 0 0 0.5rem 0; font-size: 1rem; color: var(--color-text-primary);">
                    Détails Cardiologie
                  </h3>
                  <div class="form-group">
                    <label class="form-label">Résultats ECG</label>
                    <div class="form-control" style="background-color: var(--color-bg-alt); min-height: 80px; white-space: pre-wrap;">
                      {patient.value.resultats_ecg}
                    </div>
                  </div>
                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                    <div class="form-group">
                      <label class="form-label">Fréquence cardiaque au repos</label>
                      <div class="form-control" style="background-color: var(--color-bg-alt); display: flex; align-items: center; gap: 0.5rem;">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2">
                          <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
                        </svg>
                        {patient.value.frequence_cardiaque_repos} bpm
                      </div>
                    </div>
                    <div class="form-group">
                      <label class="form-label">Tension Artérielle</label>
                      <div class="form-control" style="background-color: var(--color-bg-alt); display: flex; align-items: center;">
                        {patient.value.tension_arterielle} mmHg
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          ) : (
            <div class="alert alert-warning">Patient introuvable.</div>
          )}
        </div>
      </DashboardLayout>
    );
  }
});
