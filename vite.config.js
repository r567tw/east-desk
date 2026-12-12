import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  if (mode === 'pages') {
    const { VITE_EAST_API_BASE } = loadEnv(mode, process.cwd())
    const api = URL.canParse(VITE_EAST_API_BASE) ? new URL(VITE_EAST_API_BASE) : null
    if (!/^https:\/\//i.test(VITE_EAST_API_BASE || '') || !api || api.username || api.password || api.search || api.hash) {
      throw new Error('GitHub Pages requires VITE_EAST_API_BASE to be an HTTPS API URL without credentials, a query, or a fragment.')
    }
  }

  const env = loadEnv(mode, process.cwd(), 'EAST_')
  const proxy = {
    '/api': {
      target: env.EAST_DEV_TARGET || 'http://127.0.0.1:8000',
      changeOrigin: true,
    },
  }

  return {
    plugins: [vue()],
    server: { proxy },
    preview: { proxy },
  }
})
