<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { request } from '../api.js'
import { setToken } from '../session.js'

const router = useRouter()
const email = ref('')
const password = ref('')
const busy = ref(false)
const error = ref('')

async function login() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    const result = await request('/login', {
      method: 'POST',
      auth: false,
      body: { email: email.value.trim(), password: password.value },
    })
    if (typeof result.token !== 'string' || !result.token) throw new Error('East 未回傳登入憑證。')
    setToken(result.token)
    await router.replace({ name: 'todos' })
  } catch (failure) {
    error.value = failure.message
  } finally {
    password.value = ''
    busy.value = false
  }
}
</script>

<template>
  <section class="card login">
    <h1>登入 East Desk</h1>
    <p class="muted">使用你的 East 帳號查看與管理待辦。</p>
    <form class="stack" @submit.prevent="login">
      <label>電子郵件<input v-model="email" type="email" autocomplete="username" required></label>
      <label>密碼<input v-model="password" type="password" autocomplete="current-password" required></label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button :disabled="busy">{{ busy ? '登入中…' : '登入' }}</button>
    </form>
  </section>
</template>
