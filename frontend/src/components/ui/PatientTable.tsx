import { defineComponent, PropType } from 'vue';
import { Patient, TypeDossier } from '../../types';

export default defineComponent({
  name: 'PatientTable',
  props: {
    patients: { type: Array as PropType<Patient[]>, required: true },
    loading: { type: Boolean, default: false },
    onView: { type: Function as PropType<(id: string) => void>, required: true },
    onEdit: { type: Function as PropType<(id: string) => void>, required: true },
    onDelete: { type: Function as PropType<(id: string) => void>, required: true },
  },
  setup(props) {
    const badgeClass = (type: TypeDossier) => {
      switch (type) {
        case TypeDossier.CHIRURGIE_GENERALE: return 'badge badge-chirurgie';
        case TypeDossier.URGENCE:            return 'badge badge-urgence';
        case TypeDossier.ONCOLOGIE:          return 'badge badge-oncologie';
        case TypeDossier.CARDIOLOGIE:        return 'badge badge-cardiologie';
        default:                             return 'badge';
      }
    };

    const formatDate = (d: string) => {
      try { return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }); }
      catch { return d; }
    };

    const EditIcon = () => (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
      </svg>
    );

    const ViewIcon = () => (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
        <circle cx="12" cy="12" r="3"></circle>
      </svg>
    );


    const DeleteIcon = () => (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="3 6 5 6 21 6"/>
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
        <path d="M10 11v6"/><path d="M14 11v6"/>
        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
      </svg>
    );

    // Generate initials for avatar
    const getInitials = (nom: string, prenom: string) => {
      return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();
    };

    // Deterministic color based on name
    const getAvatarColor = (name: string) => {
      const colors = ['#2563eb', '#c2410c', '#7e22ce', '#be123c', '#0d9488', '#4338ca'];
      let hash = 0;
      for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
      return colors[Math.abs(hash) % colors.length];
    };

    return () => (
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Date d'hospitalisation</th>
              <th>Service</th>
              <th>Type de dossier</th>
              <th style="text-align: right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {props.loading ? (
              <tr class="loading-row">
                <td colspan={5}>
                  <span class="spinner" />
                  Chargement...
                </td>
              </tr>
            ) : props.patients.length === 0 ? (
              <tr class="empty-row">
                <td colspan={5}>Aucun patient trouvé.</td>
              </tr>
            ) : props.patients.map((p) => (
              <tr key={p.id}>
                <td>
                  <div style="display:flex; align-items:center; gap: 0.75rem;">
                    <div class="patient-avatar" style={`background-color: ${getAvatarColor(p.nom + p.prenom)}`}>
                      {getInitials(p.nom, p.prenom)}
                    </div>
                    <div>
                      <div style="font-weight: 600; color: var(--color-text-primary);">{p.prenom} {p.nom}</div>
                      <div style="font-size: 0.75rem; color: var(--color-text-muted);">ID: {p.id?.substring(0,8) || 'N/A'}</div>
                    </div>
                  </div>
                </td>
                <td>{formatDate(p.date_hospitalisation)}</td>
                <td><span class={badgeClass(p.type_dossier)}>{p.type_dossier}</span></td>
                <td style="color: var(--color-text-secondary);">{p.type_dossier}</td>
                <td>
                  <div class="table-actions" style="justify-content: flex-end;">
                    <button
                      class="btn btn-secondary btn-icon"
                      onClick={() => props.onView(p.id!)}
                      title="Voir les détails"
                    >
                      <ViewIcon />
                    </button>
                    <button
                      class="btn btn-secondary btn-icon"
                      onClick={() => props.onEdit(p.id!)}
                      title="Modifier"
                    >
                      <EditIcon />
                    </button>
                    <button
                      class="btn btn-danger btn-icon"
                      onClick={() => props.onDelete(p.id!)}
                      title="Supprimer"
                    >
                      <DeleteIcon />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
});
