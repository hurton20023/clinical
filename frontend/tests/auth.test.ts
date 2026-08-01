import { setActivePinia, createPinia } from 'pinia';
import { useAuthStore } from '../src/store/auth';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const mockStorage: any = {
  store: {} as Record<string, string>,
  getItem(key: string) { return this.store[key] || null; },
  setItem(key: string, value: string) { this.store[key] = value.toString(); },
  clear() { this.store = {}; },
  removeItem(key: string) { delete this.store[key]; },
};
global.localStorage = mockStorage;

let store: Record<string, string> = {};
const mockLocalStorage = {
  getItem: vi.fn((key: string) => store[key] || null),
  setItem: vi.fn((key: string, value: string) => {
    store[key] = value.toString();
  }),
  removeItem: vi.fn((key: string) => {
    delete store[key];
  }),
  clear: vi.fn(() => {
    store = {};
  }),
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

describe('Auth Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should initialize with empty state if no localStorage', () => {
    const authStore = useAuthStore();
    expect(authStore.token).toBeNull();
    expect(authStore.user).toBeNull();
  });

  it('should initialize with data from localStorage if exists', () => {
    localStorage.setItem('token', 'fake-token');
    localStorage.setItem('user', JSON.stringify({ id: '1', email: 'test@test.com' }));
    
    const authStore = useAuthStore();
    expect(authStore.token).toBe('fake-token');
    expect(authStore.user).toEqual({ id: '1', email: 'test@test.com' });
  });

  it('should update token and localStorage when setToken is called', () => {
    const authStore = useAuthStore();
    authStore.setToken('new-token');
    
    expect(authStore.token).toBe('new-token');
    expect(localStorage.getItem('token')).toBe('new-token');
  });

  it('should update user and localStorage when setUser is called', () => {
    const authStore = useAuthStore();
    const testUser = { id: '2', email: 'user@test.com' };
    authStore.setUser(testUser);
    
    expect(authStore.user).toEqual(testUser);
    expect(localStorage.getItem('user')).toBe(JSON.stringify(testUser));
  });

  it('should clear state and localStorage on logout', () => {
    const authStore = useAuthStore();
    authStore.setToken('temp-token');
    authStore.setUser({ id: '1', email: 'temp@test.com' });
    
    authStore.logout();
    
    expect(authStore.token).toBeNull();
    expect(authStore.user).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });
});
