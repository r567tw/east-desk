<script setup>
import { onMounted, ref } from 'vue'
import { request } from '../api.js'

const bookmarks = ref([])
const pagination = ref(null)
const requestedPage = ref(1)
const loading = ref(false)
const error = ref('')
const shortBase = destination(import.meta.env.VITE_SHORT_URL_BASE || 'https://s.r567tw.cc', ['https:'])
const dateFormat = new Intl.DateTimeFormat('zh-TW', { dateStyle: 'medium', timeStyle: 'short' })

async function loadPage(page = 1) {
  if (loading.value) return
  requestedPage.value = page
  loading.value = true
  error.value = ''

  try {
    const result = await request('/bookmarks?page=' + page)
    bookmarks.value = result.data
    pagination.value = result.meta
  } catch (failure) {
    error.value = failure.message
  } finally {
    loading.value = false
  }
}

function destination(value, protocols = ['http:', 'https:']) {
  try {
    const url = new URL(value)
    return protocols.includes(url.protocol) && !url.username && !url.password ? url : null
  } catch {
    return null
  }
}

function shortLink(code) {
  if (!shortBase || shortBase.search || shortBase.hash || typeof code !== 'string' || !code || code === '.' || code === '..') return null
  return shortBase.href.replace(/\/+$/, '') + '/' + encodeURIComponent(code)
}

onMounted(() => loadPage())
</script>

<template>
  <section aria-labelledby="bookmarks-heading">
    <div class="heading">
      <h1 id="bookmarks-heading">書籤</h1>
      <p v-if="pagination && !error" class="muted">共 {{ pagination.total }} 筆</p>
    </div>

    <div class="card bookmarks" :aria-busy="loading">
      <p v-if="loading && !pagination" class="message muted" role="status">正在載入書籤…</p>
      <div v-else-if="error" class="message">
        <p class="error" role="alert">{{ error }}</p>
        <button class="secondary" @click="loadPage(requestedPage)">重新載入</button>
      </div>
      <p v-else-if="!bookmarks.length" class="message muted">目前沒有已命名的有效短網址。</p>

      <ul v-else>
        <li v-for="item in bookmarks" :key="item.id">
          <div class="bookmark-text">
            <a v-if="destination(item.url)" class="bookmark-title" :href="destination(item.url)?.href" target="_blank" rel="noopener noreferrer">
              {{ item.title || item.url }}
            </a>
            <span v-else class="bookmark-title">{{ item.title || item.short }}</span>
            <span v-if="item.title" class="muted">{{ item.url }}</span>
            <span class="muted">
              <template v-if="item.expires_at">
                期限 <time :datetime="item.expires_at">{{ dateFormat.format(new Date(item.expires_at)) }}</time>
              </template>
              <template v-else>永久有效</template>
            </span>
          </div>
          <a v-if="shortLink(item.short)" class="secondary short-link" :href="shortLink(item.short)" target="_blank" rel="noopener noreferrer">
            {{ item.short }}
          </a>
          <span v-else class="muted">{{ item.short }}</span>
        </li>
      </ul>

      <nav v-if="!error && pagination?.last_page > 1" class="pagination" aria-label="書籤分頁">
        <button class="secondary" :disabled="loading || pagination.current_page <= 1" @click="loadPage(pagination.current_page - 1)">上一頁</button>
        <span>{{ pagination.current_page }} / {{ pagination.last_page }}</span>
        <button class="secondary" :disabled="loading || pagination.current_page >= pagination.last_page" @click="loadPage(pagination.current_page + 1)">下一頁</button>
      </nav>
    </div>
  </section>
</template>

<style scoped>
.heading { display: flex; align-items: baseline; justify-content: space-between; gap: 1rem; margin-bottom: 1.4rem; }
.heading p, .message { margin: 0; }
.message { padding: 1.25rem; text-align: center; }
.message p { margin-top: 0; }
.bookmarks ul { margin: 0; padding: 0; list-style: none; }
.bookmarks li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .75rem 1rem; padding: 1rem; }
.bookmarks li + li, .pagination { border-top: 1px solid #e3e9e1; }
.bookmark-text { display: grid; flex: 1 1 13rem; gap: .25rem; min-width: 0; overflow-wrap: anywhere; }
.bookmark-text .muted { font-size: .875rem; }
.bookmark-title { color: #235c47; font-weight: 700; }
.short-link { max-width: 100%; overflow-wrap: anywhere; padding: .45rem .75rem; border: 1px solid #cee0d2; border-radius: .55rem; font-size: .875rem; }
.pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; padding: .75rem; }
</style>
