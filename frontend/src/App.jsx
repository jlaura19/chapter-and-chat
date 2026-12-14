import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import DashboardPage from './pages/DashboardPage'
import CatalogPage from './pages/CatalogPage'
import BookFormPage from './pages/BookFormPage'
import CommunityPage from './pages/CommunityPage'
import ClubsPage from './pages/ClubsPage'
import ClubDetailPage from './pages/ClubDetailPage'
import ProfilePage from './pages/ProfilePage'
import AuthPage from './pages/AuthPage'
import api, { BROWSER_PREVIEW } from './services/api'
import { errorMessage } from './services/errors'
import { clearToken, getToken, setSession } from './services/session'
import { applyTheme } from './services/theme'
import { getDemoProfile } from './services/demoStore'

const INTRO_DURATION_MS = 2400
const INTRO_COVERS = [
  { file: 'mirror-islands.svg', className: 'opening-cover--one' },
  { file: 'unspoken-library.svg', className: 'opening-cover--two' },
  { file: 'the-vector.svg', className: 'opening-cover--three' },
  { file: 'knockemout.svg', className: 'opening-cover--four' },
  { file: 'unfelt.svg', className: 'opening-cover--five' },
]

export default function App() {
  const [isStarting, setIsStarting] = useState(true)
  const [startupError, setStartupError] = useState('')
  const [needsAuth, setNeedsAuth] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let cancelled = false

    const restoreSession = async () => {
      const startedAt = Date.now()
      setIsStarting(true)
      setStartupError('')
      let authenticated = false
      if (BROWSER_PREVIEW) {
        try {
          setSession({ accessToken: 'browser-demo', user: getDemoProfile() })
          applyTheme()
          authenticated = true
        } catch (error) {
          if (!cancelled) {
            setStartupError(error instanceof Error ? error.message : 'Could not load the browser preview.')
            setIsStarting(false)
          }
          return
        }
      } else {
        try {
          if (getToken()) {
            await api.get('/auth/me')
            authenticated = true
          }
        } catch (error) {
          if (error.response?.status !== 401) {
            if (!cancelled) {
              const fallback = error.code === 'ECONNABORTED'
                ? 'The server took too long to respond. Check that the backend is running, then try again.'
                : 'Could not reach the backend. Check that it is running, then try again.'
              setStartupError(errorMessage(error, fallback))
              setIsStarting(false)
            }
            return
          }
          clearToken()
        }
      }
      await new Promise((resolve) => setTimeout(
        resolve,
        Math.max(0, INTRO_DURATION_MS - (Date.now() - startedAt)),
      ))
      if (!cancelled) {
        setNeedsAuth(!authenticated)
        setIsStarting(false)
      }
    }

    restoreSession()
    const handleSessionExpired = () => setAttempt((count) => count + 1)
    window.addEventListener('chapter-chat:session-expired', handleSessionExpired)
    return () => {
      cancelled = true
      window.removeEventListener('chapter-chat:session-expired', handleSessionExpired)
    }
  }, [attempt])

  if (!isStarting && !startupError && needsAuth) {
    return (
      <AuthPage
        onAuthenticated={(data) => {
          setSession(data)
          applyTheme()
          setNeedsAuth(false)
        }}
      />
    )
  }

  if (isStarting || startupError) {
    return (
      <main className="opening-screen" aria-label="Opening reading space">
        <div className="opening-covers" aria-hidden="true">
          {INTRO_COVERS.map(({ file, className }) => (
            <div className={`opening-cover-card ${className}`} key={file}>
              <img src={`/demo/covers/${file}`} alt="" />
            </div>
          ))}
        </div>
        <img
          src="/chapter-and-chat-logo-transparent.png"
          alt="Chapter and Chat logo"
          className="opening-logo"
        />
        {startupError ? (
          <>
            <p role="alert" className="opening-error">{startupError}</p>
            <button type="button" onClick={() => setAttempt((count) => count + 1)} className="opening-retry">
              Try again
            </button>
          </>
        ) : (
          <p className="opening-caption">Stories are better when shared.</p>
        )}
      </main>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/catalog" element={<CatalogPage />} />
      <Route path="/books/:id" element={<BookFormPage />} />
      <Route path="/books/new" element={<BookFormPage />} />
      <Route path="/community" element={<CommunityPage />} />
      <Route path="/clubs" element={<ClubsPage />} />
      <Route path="/clubs/:id" element={<ClubDetailPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
