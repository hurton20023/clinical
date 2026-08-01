import { defineComponent, ref, onMounted, onUnmounted } from 'vue';
import { RouterView, useRouter } from 'vue-router';
import { useAuthStore } from './store/auth';

export default defineComponent({
  name: 'App',
  setup() {
    const isSessionExpired = ref(false);
    const router = useRouter();
    const authStore = useAuthStore();

    const handleSessionExpired = () => {
      isSessionExpired.value = true;
    };

    onMounted(() => {
      window.addEventListener('session-expired', handleSessionExpired);
    });

    onUnmounted(() => {
      window.removeEventListener('session-expired', handleSessionExpired);
    });

    const closeSessionModal = () => {
      isSessionExpired.value = false;
      authStore.logout();
      router.push('/login');
    };

    return () => (
      <>
        <RouterView />
        {isSessionExpired.value && (
          <div class="modal-overlay">
            <div class="modal-content" style="max-width: 400px; margin: 15vh auto; background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1);">
              <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 1rem; color: #ef4444;">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
              </div>
              <h3 style="margin-top: 0; color: #1e293b; text-align: center; font-size: 1.25rem;">Session expirée</h3>
              <p style="color: #64748b; text-align: center; margin-bottom: 1.5rem; line-height: 1.5;">Votre session a expiré ou n'est plus valide. Veuillez vous reconnecter pour continuer.</p>
              <button class="btn btn-primary" onClick={closeSessionModal} style="width: 100%; justify-content: center;">
                Retour à la connexion
              </button>
            </div>
          </div>
        )}
      </>
    );
  }
});
