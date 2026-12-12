import { setToken, token } from './session.js'

const configuredBase = import.meta.env.VITE_EAST_API_BASE || '/api'

function apiBase(value) {
  try {
    const url = new URL(value, window.location.origin)
    const sameOriginPath = /^\/(?![/\\])/u.test(value) && url.origin === window.location.origin
    const secureUrl = /^https:\/\//i.test(value) && url.protocol === 'https:'
    if ((sameOriginPath || secureUrl) && !url.username && !url.password && !url.search && !url.hash) {
      return url.href.replace(/\/+$/, '')
    }
  } catch {
    // Report malformed and disallowed URLs without exposing the configured value.
  }
  throw new Error('East API 設定無效，請使用同來源路徑或 HTTPS 網址。')
}

export async function request(path, { method = 'GET', body, auth = true, signal } = {}) {
  const url = apiBase(configuredBase) + path
  const sessionToken = auth ? token.value : null
  const headers = { Accept: 'application/json' }
  if (sessionToken) headers.Authorization = 'Bearer ' + sessionToken
  if (body) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(url, {
      method,
      headers,
      signal,
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'omit',
      redirect: 'error',
      cache: 'no-store',
    })
  } catch {
    throw new Error('無法連線到 East，請稍後再試。')
  }

  if (response.status === 401) {
    if (!auth) {
      throw new Error(path === '/login' ? '電子郵件或密碼不正確。' : 'East 拒絕這項請求。')
    }
    if (sessionToken && sessionToken === token.value) setToken(null)
    throw new Error('登入已失效，請重新登入。')
  }

  const result = await response.json().catch(() => null)
  if (response.status === 422) {
    throw new Error(Object.values(result?.errors ?? {}).flat()[0] || '請檢查輸入內容。')
  }
  if (response.status === 429) throw new Error('操作太頻繁，請稍後再試。')
  if (response.status === 404) throw new Error('找不到資料，請重新整理後再試。')
  if (!response.ok || !result) throw new Error('East 暫時無法處理這項操作。')
  return result
}
