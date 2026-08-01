import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '../store/auth';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../pages/Login')
  },
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('../pages/Dashboard'),
    meta: { requiresAuth: true }
  },
  {
    path: '/patients',
    name: 'PatientList',
    component: () => import('../pages/PatientList'),
    meta: { requiresAuth: true }
  },
  {
    path: '/patient/new',
    name: 'PatientCreate',
    component: () => import('../pages/PatientForm'),
    meta: { requiresAuth: true }
  },
  {
    path: '/patient/:id',
    name: 'PatientDetail',
    component: () => import('../pages/PatientDetail'),
    meta: { requiresAuth: true }
  },
  {
    path: '/patient/:id/edit',
    name: 'PatientEdit',
    component: () => import('../pages/PatientForm'),
    meta: { requiresAuth: true }
  },
  {
    path: '/statistics',
    name: 'Statistics',
    component: () => import('../pages/Statistics'),
    meta: { requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('../pages/Profile'),
    meta: { requiresAuth: true }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth);

  if (requiresAuth && !authStore.token) {
    next('/login');
  } else if (to.path === '/login' && authStore.token) {
    next('/');
  } else {
    next();
  }
});

export default router;
