import { defineComponent, ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../../store/auth';
import AppSidebar from '../ui/AppSidebar';
import AppHeader from '../ui/AppHeader';

/**
 * DashboardLayout — Full application shell with sidebar + header.
 * All authenticated routes are rendered inside this layout.
 */
export default defineComponent({
  name: 'DashboardLayout',
  setup(_, { slots }) {
    const router = useRouter();
    const route = useRoute();
    const authStore = useAuthStore();
    
    // Responsive sidebar state
    const isSidebarOpen = ref(false);
    const toggleSidebar = () => isSidebarOpen.value = !isSidebarOpen.value;
    const closeSidebar = () => isSidebarOpen.value = false;

    const navItems = [
      { label: 'Tableau de bord', icon: 'dashboard', path: '/', name: 'Dashboard' },
      { label: 'Patients', icon: 'patients', path: '/patients', name: 'PatientList' },
      { label: 'Ajouter un patient', icon: 'add', path: '/patient/new', name: 'PatientCreate' },
      { label: 'Statistiques', icon: 'stats', path: '/statistics', name: 'Statistics' },
      { label: 'Paramètres', icon: 'settings', path: '/profile', name: 'Profile' },
    ];

    const handleLogout = () => {
      authStore.logout();
      router.push('/login');
    };

    const handleNavigate = (path: string) => {
      if (path && path !== '#') {
        router.push(path);
        closeSidebar(); // auto-close on navigate on mobile
      }
    };

    const headerTitle = () => {
      const r = route.name as string;
      if (r === 'PatientCreate') return 'Ajouter un patient';
      if (r === 'PatientEdit') return 'Modifier le patient';
      if (r === 'PatientList') return 'Liste des patients';
      if (r === 'Statistics') return 'Statistiques';
      if (r === 'Profile') return 'Mon Profil';
      return 'Tableau de bord';
    };

    return () => (
      <div class="dashboard-layout">
        <div 
          class={['sidebar-overlay', { show: isSidebarOpen.value }]} 
          onClick={closeSidebar}
        />
        <AppSidebar
          navItems={navItems}
          activeRoute={route.name as string}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
          isOpen={isSidebarOpen.value}
          onClose={closeSidebar}
        />
        <div class="dashboard-main">
          <AppHeader
            title={headerTitle()}
            user={authStore.user}
            onLogout={handleLogout}
            onToggleSidebar={toggleSidebar}
          />
          <div class="dashboard-content">
            {slots.default?.()}
          </div>
        </div>
      </div>
    );
  }
});
