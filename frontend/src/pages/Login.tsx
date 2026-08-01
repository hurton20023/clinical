import { defineComponent, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';
import api from '../api/axios';
import LoginLayout from '../components/layouts/LoginLayout';

export default defineComponent({
  name: 'Login',
  setup() {
    const email = ref('test@hospital.com');
    const password = ref('password123');
    const error = ref('');
    const loading = ref(false);

    const router = useRouter();
    const authStore = useAuthStore();

    const handleLogin = async (e: Event) => {
      e.preventDefault();
      error.value = '';
      loading.value = true;
      try {
        const response = await api.post('/auth/login', {
          email: email.value,
          mot_de_passe: password.value,
        });
        authStore.setToken(response.data.token);
        authStore.setUser(response.data.user);
        router.push('/');
      } catch (err: any) {
        error.value = err.response?.data?.error || 'Erreur de connexion';
      } finally {
        loading.value = false;
      }
    };

    return () => (
      <LoginLayout>
        <div class="login-card">
          {/* Logo */}
          <div class="login-logo">
            <div class="login-logo-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </div>
            <div>
              <div class="login-logo-text">Gestion des Dossiers Médicaux</div>
              <div class="login-logo-sub">Hôpital Central</div>
            </div>
          </div>

          <h2 class="login-title">Connexion</h2>
          <p class="login-subtitle">Accédez à votre espace personnel</p>

          {error.value && <div class="alert alert-danger">{error.value}</div>}

          <form onSubmit={handleLogin}>
            <div class="form-group">
              <label class="form-label">Adresse email</label>
              <input
                id="email"
                type="email"
                class="form-control"
                placeholder="exemple@hopital.fr"
                value={email.value}
                onInput={(e: any) => email.value = e.target.value}
                required
              />
            </div>

            <div class="form-group" style="margin-bottom: 1.5rem;">
              <label class="form-label">Mot de passe</label>
              <input
                id="password"
                type="password"
                class="form-control"
                placeholder="••••••••"
                value={password.value}
                onInput={(e: any) => password.value = e.target.value}
                required
              />
            </div>

            <button
              id="login-btn"
              type="submit"
              class="btn btn-primary"
              style="width: 100%; padding: 0.75rem;"
              disabled={loading.value}
            >
              {loading.value ? (
                <>
                  <span class="spinner" />
                  Connexion en cours...
                </>
              ) : (
                'Se connecter'
              )}
            </button>
          </form>
        </div>
      </LoginLayout>
    );
  },
});
