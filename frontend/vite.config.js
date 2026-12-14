import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendOrigin = env.VITE_API_ORIGIN || 'http://localhost:8000'
  const websocketOrigin = backendOrigin.replace(/^http/, 'ws')
  const proxy = {
    '/api': {
      target: backendOrigin,
      changeOrigin: true,
      secure: false,
    },
    '/ws': {
      target: websocketOrigin,
      ws: true,
      changeOrigin: true,
    },
  }

  return {
    plugins: [react()],
    server: {
      host: '0.0.0.0',
      port: 5173,
      proxy,
    },
    preview: {
      host: '0.0.0.0',
      port: 4173,
      proxy,
    },
  }
})
