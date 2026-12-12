<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppNav from './components/AppNav.vue'
import { request } from './api.js'
import { setToken, token } from './session.js'

const router = useRouter()
const signingOut = ref(false)
const sessionMessage = ref('')

watch(token, (value) => {
  if (!value) {
    if (!signingOut.value) sessionMessage.value = '登入已失效，請重新登入。'
    router.replace({ name: 'login' })
  } else {
    sessionMessage.value = ''
  }
}, { flush: 'sync' })

async function signOut() {
  if (signingOut.value) return
  signingOut.value = true
  try {
    await request('/logout', { method: 'POST', signal: AbortSignal.timeout(5000) })
  } catch {
    sessionMessage.value = '已登出這個分頁。East 未確認伺服器端登出。'
  } finally {
    setToken(null)
    signingOut.value = false
  }
}
</script>

<template>
  <AppNav :signed-in="Boolean(token)" :signing-out="signingOut" @sign-out="signOut" />
  <main class="shell">
    <p v-if="sessionMessage" class="notice" role="status">{{ sessionMessage }}</p>
    <RouterView />
  </main>
</template>
