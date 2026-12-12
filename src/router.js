import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import LoginView from './views/LoginView.vue'
import TasksView from './views/TasksView.vue'
import { token } from './session.js'

export const router = createRouter({
  history: import.meta.env.MODE === 'pages'
    ? createWebHashHistory(import.meta.env.BASE_URL)
    : createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', name: 'login', component: LoginView },
    { path: '/todos', name: 'todos', component: TasksView, meta: { auth: true } },
    { path: '/bookmarks', name: 'bookmarks', component: () => import('./views/BookmarksView.vue'), meta: { auth: true } },
    { path: '/weather', name: 'weather', component: () => import('./views/WeatherView.vue') },
    { path: '/astro', name: 'astro', component: () => import('./views/AstroView.vue') },
    { path: '/:pathMatch(.*)*', redirect: { name: 'todos' } },
  ],
})

router.beforeEach((to) => {
  if (to.meta.auth && !token.value) return { name: 'login' }
  if (to.name === 'login' && token.value) return { name: 'todos' }
})
