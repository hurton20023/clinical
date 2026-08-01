import { defineComponent, PropType, ref, onMounted, onUnmounted } from 'vue';
import { RouterLink } from 'vue-router';
import { User } from '../../types';

/**
 * AppHeader — Top navigation bar of the dashboard with title, notifications, and user info.
 */
export default defineComponent({
  name: 'AppHeader',
  props: {
    title: { type: String, required: true },
    user: { type: Object as PropType<User | null>, default: null },
    onLogout: { type: Function as PropType<() => void>, required: true },
    onToggleSidebar: { type: Function as PropType<() => void>, required: false },
  },
  setup(props) {
    const getInitial = (email?: string) => (email ? email[0].toUpperCase() : 'U');
    const isDropdownOpen = ref(false);
    const dropdownRef = ref<HTMLElement | null>(null);

    const toggleDropdown = () => {
      isDropdownOpen.value = !isDropdownOpen.value;
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
        isDropdownOpen.value = false;
      }
    };

    onMounted(() => {
      document.addEventListener('click', handleClickOutside);
    });

    onUnmounted(() => {
      document.removeEventListener('click', handleClickOutside);
    });

    const handleLogoutClick = () => {
      isDropdownOpen.value = false;
      props.onLogout();
    };

    return () => (
      <header class="dashboard-header">
        <div class="header-left">
          <button 
            class="header-hamburger" 
            onClick={props.onToggleSidebar}
            style="display: none; background: none; border: none; cursor: pointer; padding: 0.5rem; margin-right: 0.5rem; color: var(--color-text-primary);"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          <h1 class="header-title">{props.title}</h1>
        </div>

        <div class="header-right">


          {/* User Dropdown */}
          <div ref={dropdownRef} style="position: relative;">
            <button class="header-user" onClick={toggleDropdown} title="Menu utilisateur">
              <div class="header-avatar">{getInitial(props.user?.email)}</div>
              <div class="header-user-info">
                <div class="header-user-name">
                  {props.user?.email ? props.user.email.split('@')[0].replace(/\./g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Utilisateur'}
                </div>
                <div class="header-user-role">{props.user?.email ? props.user.email : 'Personnel hospitalier'}</div>
              </div>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style={{ color: '#94a3b8', transform: isDropdownOpen.value ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </button>
            
            {isDropdownOpen.value && (
              <div class="user-dropdown-menu">
                <div class="user-dropdown-header">
                  <strong>Connecté en tant que</strong>
                  <span>{props.user?.email}</span>
                </div>
                <div class="user-dropdown-divider"></div>
                <RouterLink to="/profile" class="user-dropdown-item" style="text-decoration: none;" onClick={() => isDropdownOpen.value = false}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  Mon profil
                </RouterLink>
                <RouterLink to="/profile" class="user-dropdown-item" style="text-decoration: none;" onClick={() => isDropdownOpen.value = false}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                  Paramètres
                </RouterLink>
                <div class="user-dropdown-divider"></div>
                <button class="user-dropdown-item danger" onClick={handleLogoutClick}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                  Se déconnecter
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
    );
  }
});
