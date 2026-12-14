import axios from 'axios'
import { clearToken, getToken } from './session'
import { demoAdapter } from './demoStore'

export const BACKEND_ENABLED = import.meta.env.VITE_USE_BACKEND === 'true'
export const BROWSER_PREVIEW = !BACKEND_ENABLED
const API_ORIGIN = import.meta.env.PROD
  ? import.meta.env.VITE_API_ORIGIN?.replace(/\/$/, '')
  : ''

const api = axios.create({
  baseURL: API_ORIGIN ? `${API_ORIGIN}/api` : '/api',
  timeout: 10000,
  ...(BROWSER_PREVIEW ? { adapter: demoAdapter } : {}),
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && !error.config?.url?.startsWith('/auth/')) {
      clearToken()
      window.dispatchEvent(new Event('chapter-chat:session-expired'))
    }
    return Promise.reject(error)
  },
)

export default api
