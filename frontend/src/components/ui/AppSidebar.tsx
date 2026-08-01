import { defineComponent, PropType } from 'vue';

interface NavItem {
  label: string;
  icon: string;
  path: string;
  name: string;
}

const icons: Record<string, () => any> = {
  dashboard: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  ),
  patients: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  add: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
    </svg>
  ),
  stats: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
    </svg>
  ),
  settings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  ),
  logout: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
      <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
};

/**
 * AppSidebar — The left navigation sidebar of the dashboard.
 */
export default defineComponent({
  name: 'AppSidebar',
  props: {
    navItems: { type: Array as PropType<NavItem[]>, required: true },
    activeRoute: { type: String, default: '' },
    onNavigate: { type: Function as PropType<(path: string) => void>, required: true },
    onLogout: { type: Function as PropType<() => void>, required: true },
    isOpen: { type: Boolean, default: false },
    onClose: { type: Function as PropType<() => void>, required: false },
  },
  setup(props) {
    const IconComponent = (name: string) => {
      const render = icons[name];
      return render ? render() : null;
    };

    return () => (
      <aside class={['sidebar', { open: props.isOpen }]}>
        <div class="sidebar-header">
          <div class="sidebar-brand">
            <div class="sidebar-brand-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </div>
            <div>
              <div class="sidebar-brand-text">Gestion des<br/>Dossiers Médicaux</div>
            </div>
          </div>
          <button class="sidebar-close-btn" onClick={props.onClose} style="display: none; background: none; border: none; color: white; cursor: pointer;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <nav class="sidebar-nav">
          {props.navItems.slice(0, 2).map((item) => (
            <button
              key={item.label}
              class={`sidebar-nav-item ${props.activeRoute === item.name ? 'active' : ''}`}
              onClick={() => props.onNavigate(item.path)}
            >
              {IconComponent(item.icon)}
              <span>{item.label}</span>
            </button>
          ))}

          <div class="sidebar-divider" />

          {props.navItems.slice(2).map((item) => (
            <button
              key={item.label}
              class={`sidebar-nav-item ${props.activeRoute === item.name ? 'active' : ''}`}
              onClick={() => props.onNavigate(item.path)}
            >
              {IconComponent(item.icon)}
              <span>{item.label}</span>
            </button>
          ))}

          <div class="sidebar-divider" />

          <button class="sidebar-nav-item" onClick={props.onLogout}>
            {IconComponent('logout')}
            <span>Déconnexion</span>
          </button>
        </nav>

        <div class="sidebar-footer">
          <div class="sidebar-footer-copy">
            © 2026 Hôpital Central<br/>v1.0.0
          </div>
        </div>
      </aside>
    );
  }
});
