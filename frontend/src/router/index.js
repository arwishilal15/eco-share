import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { guestOnly: true }
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { guestOnly: true }
  },
  {
    path: '/',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/items',
    name: 'items',
    component: () => import('@/views/ItemListView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/items/new',
    name: 'item-create',
    component: () => import('@/views/ItemFormView.vue'),
    meta: { requiresAuth: true, roles: ['pemilik'] }
  },
  {
    path: '/items/:id/edit',
    name: 'item-edit',
    component: () => import('@/views/ItemFormView.vue'),
    meta: { requiresAuth: true, roles: ['pemilik'] },
    props: true
  },
  {
    path: '/transactions',
    name: 'transactions',
    component: () => import('@/views/TransactionHistoryView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/unauthorized',
    name: 'unauthorized',
    component: () => import('@/views/UnauthorizedView.vue')
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Guard global: cek autentikasi (dari JWT di store) & otorisasi (role)
router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { name: 'dashboard' }
  }

  if (to.meta.roles && !to.meta.roles.includes(auth.role)) {
    return { name: 'unauthorized' }
  }

  return true
})

export default router
