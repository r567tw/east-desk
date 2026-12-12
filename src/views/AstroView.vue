<script setup>
import { ref, watch } from 'vue'
import { request } from '../api.js'

const signs = [
  '牡羊座', '金牛座', '雙子座', '巨蟹座', '獅子座', '處女座',
  '天秤座', '天蠍座', '射手座', '摩羯座', '水瓶座', '雙魚座',
]
const categories = [
  { key: 'all', label: '整體' },
  { key: 'love', label: '愛情' },
  { key: 'career', label: '事業' },
  { key: 'money', label: '財運' },
]

const sign = ref('射手座')
const horoscope = ref(null)
const loading = ref(false)
const error = ref('')
const retry = ref(0)

watch([sign, retry], async ([selectedSign], _, onCleanup) => {
  const controller = new AbortController()
  onCleanup(() => controller.abort())

  loading.value = true
  error.value = ''
  horoscope.value = null

  try {
    const { result } = await request('/astro/' + encodeURIComponent(selectedSign), {
      auth: false,
      signal: controller.signal,
    })
    if (controller.signal.aborted) return
    if (!result?.title) throw new Error('East 未回傳星座運勢。')
    horoscope.value = result
  } catch (failure) {
    if (!controller.signal.aborted) error.value = failure.message
  } finally {
    if (!controller.signal.aborted) loading.value = false
  }
}, { immediate: true })
</script>

<template>
  <section class="astro">
    <div class="astro-heading">
      <h1>星座運勢</h1>
      <label>星座
        <select v-model="sign">
          <option v-for="option in signs" :key="option">{{ option }}</option>
        </select>
      </label>
    </div>

    <p v-if="loading" class="card astro-state muted" role="status">正在載入{{ sign }}的運勢…</p>
    <div v-else-if="error" class="card astro-state">
      <p class="error" role="alert">{{ error }}</p>
      <button class="secondary" @click="retry++">重新載入</button>
    </div>
    <article v-else-if="horoscope" class="card horoscope">
      <h2>{{ horoscope.title }}</h2>
      <section v-for="category in categories" :key="category.key">
        <h3>{{ category.label }}</h3>
        <p>{{ horoscope[category.key] || '目前無資料' }}</p>
      </section>
    </article>
  </section>
</template>

<style scoped>
.astro { display: grid; gap: 1rem; }
.astro-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: .4rem; }
.astro-heading label { display: flex; align-items: center; gap: .55rem; }
select { padding: .55rem .75rem; border: 1px solid #a9b8ae; border-radius: .55rem; color: inherit; background: white; font: inherit; }
.astro-state, .horoscope { margin: 0; padding: clamp(1rem, 4vw, 1.75rem); }
.astro-state p, .horoscope h2 { margin-top: 0; }
.horoscope section { padding-block: .85rem; border-top: 1px solid #e3e9e1; }
.horoscope section:last-child { padding-bottom: 0; }
.horoscope h3 { margin: 0 0 .35rem; color: #235c47; font-size: 1rem; }
.horoscope p { margin: 0; white-space: pre-line; }
</style>
