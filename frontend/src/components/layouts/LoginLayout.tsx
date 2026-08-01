import { defineComponent } from 'vue';

/**
 * LoginLayout — Wraps the login page with a full-screen dark gradient background.
 * Only used by unauthenticated routes.
 */
export default defineComponent({
  name: 'LoginLayout',
  setup(_, { slots }) {
    return () => (
      <div class="login-layout">
        {slots.default?.()}
      </div>
    );
  }
});
