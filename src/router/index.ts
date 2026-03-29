import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/auth/RegisterView.vue'),
    meta: { requiresAuth: false },
  },
  // Child routes
  {
    path: '/',
    component: () => import('@/views/child/ChildLayout.vue'),
    meta: { requiresAuth: true, role: 'child' },
    children: [
      { path: '', name: 'child-home', component: () => import('@/views/child/HomeView.vue') },
      { path: 'tasks', name: 'child-tasks', component: () => import('@/views/child/TasksView.vue') },
      { path: 'signin', name: 'child-signin', component: () => import('@/views/child/SignInView.vue') },
      { path: 'gacha', name: 'child-gacha', component: () => import('@/views/child/GachaView.vue') },
      { path: 'profile', name: 'child-profile', component: () => import('@/views/child/ProfileView.vue') },
    ],
  },
  // Parent routes
  {
    path: '/parent',
    component: () => import('@/views/parent/ParentLayout.vue'),
    meta: { requiresAuth: true, role: 'parent' },
    children: [
      { path: '', name: 'parent-dashboard', component: () => import('@/views/parent/DashboardView.vue') },
      { path: 'tasks', name: 'parent-tasks', component: () => import('@/views/parent/TaskManageView.vue') },
      { path: 'approvals', name: 'parent-approvals', component: () => import('@/views/parent/ApprovalsView.vue') },
      { path: 'gacha', name: 'parent-gacha', component: () => import('@/views/parent/GachaManageView.vue') },
      { path: 'settings', name: 'parent-settings', component: () => import('@/views/parent/SettingsView.vue') },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  if (!auth.initialized) {
    await auth.initialize()
  }

  if (to.meta.requiresAuth !== false && !auth.user) {
    return { name: 'login' }
  }

  if (to.meta.role && auth.profile?.role !== to.meta.role) {
    // Redirect to the correct home based on role
    if (auth.profile?.role === 'parent') return { name: 'parent-dashboard' }
    if (auth.profile?.role === 'child') return { name: 'child-home' }
    return { name: 'login' }
  }
})

export default router
