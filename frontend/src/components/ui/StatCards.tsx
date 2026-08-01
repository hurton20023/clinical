import { defineComponent, PropType } from 'vue';
import { TypeDossier } from '../../types';

/**
 * StatCards — Displays the 5 stat summary cards at the top of the dashboard.
 */
interface Stats {
  total: number;
  chirurgie: number;
  urgence: number;
  oncologie: number;
  cardiologie: number;
}

export default defineComponent({
  name: 'StatCards',
  props: {
    stats: { type: Object as PropType<Stats>, required: true },
  },
  setup(props) {
    const pct = (val: number) => props.stats.total > 0 ? ((val / props.stats.total) * 100).toFixed(1) : '0.0';

    return () => {
      const s = props.stats;
      return (
        <div class="stats-grid">
          {/* Total patients */}
          <div class="stat-card total-card">
            <div class="stat-card-main">
              <div class="stat-icon-wrap primary-soft">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <div class="stat-content">
                <div class="stat-label">Total patients</div>
                <div class="stat-value">{s.total.toLocaleString('fr-FR')}</div>
                <div class="stat-trend">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
                  <span>+{Math.floor(s.total * 0.026) || 1} ce mois</span>
                </div>
              </div>
            </div>
          </div>

          {/* Chirurgie */}
          <div class="stat-card">
            <div class="stat-card-main">
              <div class="stat-icon-wrap blue">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                  <polyline points="10 9 9 9 8 9"/>
                </svg>
              </div>
              <div class="stat-content">
                <div class="stat-label">Chirurgie</div>
                <div class="stat-value-row">
                  <div class="stat-value">{s.chirurgie}</div>
                  <div class="stat-percent-label">{pct(s.chirurgie)}%</div>
                </div>
              </div>
            </div>
            <div class="stat-bar">
              <div class="stat-bar-fill blue" style={`width: ${pct(s.chirurgie)}%`} />
            </div>
          </div>

          {/* Urgence */}
          <div class="stat-card">
            <div class="stat-card-main">
              <div class="stat-icon-wrap orange">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ea580c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                </svg>
              </div>
              <div class="stat-content">
                <div class="stat-label">Urgence</div>
                <div class="stat-value-row">
                  <div class="stat-value">{s.urgence}</div>
                  <div class="stat-percent-label">{pct(s.urgence)}%</div>
                </div>
              </div>
            </div>
            <div class="stat-bar">
              <div class="stat-bar-fill orange" style={`width: ${pct(s.urgence)}%`} />
            </div>
          </div>

          {/* Oncologie */}
          <div class="stat-card">
            <div class="stat-card-main">
              <div class="stat-icon-wrap purple">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9333ea" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
                  <path d="m14.31 8 5.74 9.94M9.69 8h11.48M7.38 12l5.74-9.94M9.69 16 3.95 6.06M14.31 16H2.83m13.79-4-5.74 9.94"/>
                </svg>
              </div>
              <div class="stat-content">
                <div class="stat-label">Oncologie</div>
                <div class="stat-value-row">
                  <div class="stat-value">{s.oncologie}</div>
                  <div class="stat-percent-label">{pct(s.oncologie)}%</div>
                </div>
              </div>
            </div>
            <div class="stat-bar">
              <div class="stat-bar-fill purple" style={`width: ${pct(s.oncologie)}%`} />
            </div>
          </div>

          {/* Cardiologie */}
          <div class="stat-card">
            <div class="stat-card-main">
              <div class="stat-icon-wrap red">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#e11d48" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 0C1.46 6.7 1.33 10.28 4 13l8 8 8-8c2.67-2.72 2.54-6.3.42-8.42z"/>
                </svg>
              </div>
              <div class="stat-content">
                <div class="stat-label">Cardiologie</div>
                <div class="stat-value-row">
                  <div class="stat-value">{s.cardiologie}</div>
                  <div class="stat-percent-label">{pct(s.cardiologie)}%</div>
                </div>
              </div>
            </div>
            <div class="stat-bar">
              <div class="stat-bar-fill red" style={`width: ${pct(s.cardiologie)}%`} />
            </div>
          </div>
        </div>
      );
    };
  }
});
