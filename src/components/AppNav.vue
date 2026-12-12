<script setup>
defineProps({
  signedIn: Boolean,
  signingOut: Boolean,
})
defineEmits(['sign-out'])

const links = [
  { name: 'todos', label: '待辦', requiresSignIn: true },
  { name: 'bookmarks', label: '書籤', requiresSignIn: true },
  { name: 'weather', label: '天氣' },
  { name: 'astro', label: '星座' },
]
</script>

<template>
  <header class="topbar">
    <div class="topbar-inner">
      <RouterLink class="brand" :to="{ name: 'todos' }">
        <span class="brand-mark" aria-hidden="true">E</span>
        East Desk
      </RouterLink>

      <nav aria-label="主要導覽">
        <template v-for="link in links" :key="link.name">
          <RouterLink v-if="signedIn || !link.requiresSignIn" :to="{ name: link.name }">
            {{ link.label }}
          </RouterLink>
        </template>
      </nav>

      <button v-if="signedIn" class="secondary" :disabled="signingOut" @click="$emit('sign-out')">登出</button>
      <RouterLink v-else class="login-link" :to="{ name: 'login' }">登入</RouterLink>
    </div>
  </header>
</template>

<style scoped>
.topbar { border-bottom: 1px solid #d9e1d8; background: #fcfdf9; }
.topbar-inner { width: min(100% - 2rem, 46rem); margin-inline: auto; display: flex; flex-wrap: wrap; align-items: center; gap: .4rem 1rem; min-height: 4.4rem; padding-block: .5rem; }
.brand { display: inline-flex; align-items: center; gap: .65rem; margin-right: auto; color: inherit; font-weight: 750; text-decoration: none; white-space: nowrap; }
.brand-mark { display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: .55rem; color: white; background: #235c47; }
nav { display: flex; flex-wrap: wrap; gap: .25rem; }
nav a, .login-link { padding: .55rem .7rem; border-radius: .5rem; color: #235c47; text-decoration: none; white-space: nowrap; }
nav a:hover, .login-link:hover { background: #f0f6f0; }
nav .router-link-exact-active { background: #e2eee4; font-weight: 700; }

@media (max-width: 25rem) {
  nav { order: 1; flex-basis: 100%; }
}
</style>
