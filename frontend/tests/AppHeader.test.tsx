import { mount } from '@vue/test-utils';
import { describe, it, expect, vi } from 'vitest';
import AppHeader from '../src/components/ui/AppHeader';

describe('AppHeader', () => {
  it('should render the title', () => {
    const wrapper = mount(AppHeader, {
      props: {
        title: 'Dashboard',
        onLogout: vi.fn(),
      }
    });
    
    expect(wrapper.text()).toContain('Dashboard');
  });

  it('should call onToggleSidebar prop when hamburger is clicked', async () => {
    const onToggleSidebar = vi.fn();
    const wrapper = mount(AppHeader, {
      props: {
        title: 'Dashboard',
        onLogout: vi.fn(),
        onToggleSidebar,
      }
    });
    
    // Find hamburger button
    const button = wrapper.find('.header-hamburger');
    await button.trigger('click');
    
    expect(onToggleSidebar).toHaveBeenCalled();
  });
});
