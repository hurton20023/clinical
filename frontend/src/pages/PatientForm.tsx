import { defineComponent, onMounted, reactive, ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { usePatientsStore } from '../store/patients';
import { Patient, TypeDossier } from '../types';
import api from '../api/axios';
import DashboardLayout from '../components/layouts/DashboardLayout';

export default defineComponent({
  name: 'PatientForm',
  setup() {
    const route = useRoute();
    const router = useRouter();
    const patientsStore = usePatientsStore();

    const isEdit = computed(() => route.name === 'PatientEdit');
    const patientId = route.params.id as string;

    const loading = ref(false);
    const error = ref('');

    const form = reactive<Partial<Patient>>({
      nom: '',
      prenom: '',
      date_hospitalisation: new Date().toISOString().split('T')[0],
      type_dossier: TypeDossier.CHIRURGIE_GENERALE,
      heure_arrivee: '',
      niveau_triage: 1,
      gravite_initiale: '',
      type_tumeur: '',
      stade: 'I',
      traitement_en_cours: '',
      resultats_ecg: '',
      frequence_cardiaque_repos: 70,
      tension_arterielle: '120/80',
    });

    onMounted(async () => {
      if (isEdit.value && patientId) {
        loading.value = true;
        try {
          const res = await api.get(`/patients/${patientId}`);
          Object.assign(form, res.data);
          if (form.date_hospitalisation) {
            form.date_hospitalisation = new Date(form.date_hospitalisation).toISOString().split('T')[0];
          }
          if (form.heure_arrivee) {
            const d = new Date(form.heure_arrivee);
            form.heure_arrivee = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
          }
        } catch {
          error.value = 'Erreur lors du chargement des données.';
        } finally {
          loading.value = false;
        }
      }
    });

    const toastMessage = ref('');
    const toastType = ref<'success' | 'error'>('success');

    const validationErrors = reactive<Record<string, boolean>>({});

    const validateForm = (): boolean => {
      // Reset errors
      for (const key in validationErrors) delete validationErrors[key];
      let isValid = true;

      const requireField = (field: keyof Patient) => {
        if (!form[field] || String(form[field]).trim() === '') {
          validationErrors[field] = true;
          isValid = false;
        }
      };

      requireField('nom');
      requireField('prenom');
      requireField('date_hospitalisation');
      requireField('type_dossier');

      if (form.type_dossier === TypeDossier.URGENCE) {
        requireField('heure_arrivee');
        requireField('niveau_triage');
        requireField('gravite_initiale');
      } else if (form.type_dossier === TypeDossier.ONCOLOGIE) {
        requireField('type_tumeur');
        requireField('stade');
        requireField('traitement_en_cours');
      } else if (form.type_dossier === TypeDossier.CARDIOLOGIE) {
        if (form.frequence_cardiaque_repos === undefined || form.frequence_cardiaque_repos === null) {
          validationErrors['frequence_cardiaque_repos'] = true;
          isValid = false;
        }
        requireField('tension_arterielle');
        requireField('resultats_ecg');
      }
      return isValid;
    };

    const handleSubmit = async (e: Event) => {
      e.preventDefault();
      error.value = '';
      if (!validateForm()) {
        error.value = "Veuillez remplir tous les champs obligatoires en rouge.";
        return;
      }
      try {
        if (isEdit.value) {
          await patientsStore.updatePatient(patientId, form as Patient);
          toastMessage.value = 'Patient modifié avec succès.';
        } else {
          await patientsStore.createPatient(form as Patient);
          toastMessage.value = 'Patient ajouté avec succès.';
        }
        toastType.value = 'success';
        
        // Wait a short moment to display the toast, then redirect back
        setTimeout(() => {
          router.back();
        }, 1200);

      } catch (err: any) {
        if (err.response?.data?.details) {
          // Handle Zod validation errors from backend
          err.response.data.details.forEach((d: any) => {
            validationErrors[d.field] = true;
          });
          error.value = "Erreur de validation (Backend).";
        } else {
          error.value = "Erreur lors de l'enregistrement.";
        }
      }
    };

    const SectionCard = (props: { title: string }, { slots }: any) => (
      <div class="form-section" style="margin-bottom: 1.5rem;">
        <div class="form-section-header">
          <h3 class="form-section-title">{props.title}</h3>
        </div>
        <div class="form-section-body">
          {slots.default?.()}
        </div>
      </div>
    );

    return () => (
      <DashboardLayout>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
          <div />
          <button class="btn btn-secondary" onClick={() => router.back()}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
            </svg>
            Retour
          </button>
        </div>

        {error.value && <div class="alert alert-danger">{error.value}</div>}

        {loading.value ? (
          <div style="text-align: center; padding: 3rem; color: var(--color-text-muted);">
            <span class="spinner" />Chargement en cours...
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* General info section */}
            <SectionCard title="Informations Générales">
              <div class="form-grid form-grid-2">
                <div class="form-group">
                  <label class="form-label">Nom *</label>
                  <input id="nom" type="text" class={['form-control', { 'has-error': validationErrors.nom }]} value={form.nom}
                    onInput={(e: any) => form.nom = e.target.value} required />
                </div>
                <div class="form-group">
                  <label class="form-label">Prénom *</label>
                  <input id="prenom" type="text" class={['form-control', { 'has-error': validationErrors.prenom }]} value={form.prenom}
                    onInput={(e: any) => form.prenom = e.target.value} required />
                </div>
                <div class="form-group">
                  <label class="form-label">Date d'hospitalisation *</label>
                  <input id="date_hosp" type="date" class={['form-control', { 'has-error': validationErrors.date_hospitalisation }]} value={form.date_hospitalisation}
                    onInput={(e: any) => form.date_hospitalisation = e.target.value} required />
                </div>
                <div class="form-group">
                  <label class="form-label">Service *</label>
                  <select id="type_dossier" class={['form-control', { 'has-error': validationErrors.type_dossier }]} value={form.type_dossier}
                    onChange={(e: any) => form.type_dossier = e.target.value as TypeDossier}
                    required disabled={isEdit.value}>
                    {Object.values(TypeDossier).map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>
            </SectionCard>

            {/* Urgence section */}
            {form.type_dossier === TypeDossier.URGENCE && (
              <SectionCard title="Dossier Urgence">
                <div class="form-grid form-grid-2">
                  <div class="form-group">
                    <label class="form-label">Heure d'arrivée *</label>
                    <input type="datetime-local" class={['form-control', { 'has-error': validationErrors.heure_arrivee }]} value={form.heure_arrivee}
                      onInput={(e: any) => form.heure_arrivee = e.target.value} required />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Niveau de triage (1 à 5) *</label>
                    <input type="number" min="1" max="5" class={['form-control', { 'has-error': validationErrors.niveau_triage }]} value={form.niveau_triage}
                      onInput={(e: any) => form.niveau_triage = Number(e.target.value)} required />
                  </div>
                  <div class="form-group form-grid-span-2">
                    <label class="form-label">Gravité initiale *</label>
                    <input type="text" class={['form-control', { 'has-error': validationErrors.gravite_initiale }]} value={form.gravite_initiale}
                      onInput={(e: any) => form.gravite_initiale = e.target.value} required />
                  </div>
                </div>
              </SectionCard>
            )}

            {/* Oncologie section */}
            {form.type_dossier === TypeDossier.ONCOLOGIE && (
              <SectionCard title="Dossier Oncologie">
                <div class="form-grid form-grid-2">
                  <div class="form-group">
                    <label class="form-label">Type de tumeur *</label>
                    <input type="text" class={['form-control', { 'has-error': validationErrors.type_tumeur }]} value={form.type_tumeur}
                      onInput={(e: any) => form.type_tumeur = e.target.value} required />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Stade *</label>
                    <select class={['form-control', { 'has-error': validationErrors.stade }]} value={form.stade}
                      onChange={(e: any) => form.stade = e.target.value} required>
                      <option value="I">Stade I</option>
                      <option value="II">Stade II</option>
                      <option value="III">Stade III</option>
                      <option value="IV">Stade IV</option>
                    </select>
                  </div>
                  <div class="form-group form-grid-span-2">
                    <label class="form-label">Traitement en cours *</label>
                    <input type="text" class={['form-control', { 'has-error': validationErrors.traitement_en_cours }]} value={form.traitement_en_cours}
                      onInput={(e: any) => form.traitement_en_cours = e.target.value} required />
                  </div>
                </div>
              </SectionCard>
            )}

            {/* Cardiologie section */}
            {form.type_dossier === TypeDossier.CARDIOLOGIE && (
              <SectionCard title="Dossier Cardiologie">
                <div class="form-grid form-grid-2">
                  <div class="form-group">
                    <label class="form-label">Fréquence cardiaque (repos) *</label>
                    <input type="number" class={['form-control', { 'has-error': validationErrors.frequence_cardiaque_repos }]} value={form.frequence_cardiaque_repos}
                      onInput={(e: any) => form.frequence_cardiaque_repos = Number(e.target.value)} required />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Tension artérielle *</label>
                    <input type="text" class={['form-control', { 'has-error': validationErrors.tension_arterielle }]} value={form.tension_arterielle}
                      onInput={(e: any) => form.tension_arterielle = e.target.value}
                      required placeholder="120/80" />
                  </div>
                  <div class="form-group form-grid-span-2">
                    <label class="form-label">Résultats ECG *</label>
                    <textarea class={['form-control', { 'has-error': validationErrors.resultats_ecg }]} value={form.resultats_ecg}
                      onInput={(e: any) => form.resultats_ecg = e.target.value}
                      required rows={3} />
                  </div>
                </div>
              </SectionCard>
            )}

            {/* Footer actions */}
            <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem;">
              <button type="button" class="btn btn-secondary" onClick={() => router.back()}>
                Annuler
              </button>
              <button type="submit" class="btn btn-primary" disabled={patientsStore.loading || !!toastMessage.value}>
                {patientsStore.loading || !!toastMessage.value ? (
                  <><span class="spinner" />Enregistrement...</>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Enregistrer
                  </>
                )}
              </button>
            </div>
          </form>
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
  },
});
