import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendOrigin = env.VITE_BACKEND_ORIGIN || 'http://127.0.0.1:8000'

  const proxyConfig = {
    '/api': {
      target: backendOrigin,
      changeOrigin: true,
    },
    '/media': {
      target: backendOrigin,
      changeOrigin: true,
    },
  }

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: proxyConfig,
    },
    preview: {
      port: 5173,
      proxy: proxyConfig,
    },
  }
})
