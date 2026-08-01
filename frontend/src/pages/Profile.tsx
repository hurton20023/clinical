import { defineComponent } from "vue";
import { useAuthStore } from "../store/auth";
import DashboardLayout from "../components/layouts/DashboardLayout";

export default defineComponent({
  name: "Profile",
  setup() {
    const authStore = useAuthStore();
    const user = authStore.user;

    const getInitials = (email?: string) =>
      email ? email[0].toUpperCase() : "U";

    return () => (
      <DashboardLayout>
        <div
          class="section-card"
          style="max-width: 600px; margin: 0 auto; margin-top: 2rem; padding: 2.5rem;"
        >
          <div
            class="section-header"
            style="border-bottom: 1px solid var(--color-border); padding-bottom: 1.5rem; margin-bottom: 2rem;"
          >
            <h2 class="section-title">Mon Profil</h2>
          </div>

          <div style="display: flex; align-items: center; gap: 1.5rem; margin-bottom: 2rem;">
            <div style="width: 80px; height: 80px; border-radius: 50%; background: linear-gradient(135deg, #2563eb, #3b82f6); color: white; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: 600; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);">
              {getInitials(user?.email)}
            </div>
            <div>
              <h3 style="margin: 0; font-size: 1.25rem; color: var(--color-text-primary);">
                {user?.email
                  ? user.email
                      .split("@")[0]
                      .replace(/\./g, " ")
                      .replace(/\b\w/g, (l) => l.toUpperCase())
                  : "Utilisateur"}
              </h3>
              <p style="margin: 0.25rem 0 0; color: var(--color-text-muted); font-size: 0.875rem;">
                {user?.email || "Non renseigné"}
              </p>
              <span
                class="badge"
                style="margin-top: 0.5rem; display: inline-block;"
              >
                Personnel hospitalier
              </span>
            </div>
          </div>

          <form style="display: flex; flex-direction: column; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Email</label>
              <input
                type="email"
                class="form-control"
                value={user?.email}
                disabled
                style="background-color: var(--color-bg-alt);"
              />
            </div>

            <h3 style="margin-top: 1rem; margin-bottom: 0.5rem; font-size: 1rem; color: var(--color-text-primary);">
              Changer le mot de passe
            </h3>
            <div class="form-group">
              <label class="form-label">Nouveau mot de passe</label>
              <input
                type="password"
                class="form-control"
                placeholder="••••••••"
              />
            </div>
            <div class="form-group">
              <label class="form-label">Confirmer le mot de passe</label>
              <input
                type="password"
                class="form-control"
                placeholder="••••••••"
              />
            </div>

            <div style="display: flex; justify-content: flex-end; margin-top: 1rem;">
              <button
                type="button"
                class="btn btn-primary"
                onClick={(e) => {
                  e.preventDefault();
                  alert("Fonctionnalité en cours de développement");
                }}
              >
                Sauvegarder les modifications
              </button>
            </div>
          </form>
        </div>
      </DashboardLayout>
    );
  },
});
