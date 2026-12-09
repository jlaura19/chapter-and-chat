import { useState } from 'react'
import api from '../services/api'
import { errorMessage } from '../services/errors'
import { Button, Field, Notice, inputClass } from '../components/ui'

export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const isRegister = mode === 'register'
  const isMigration = mode === 'migrate'
  const update = (key) => (event) => setForm({ ...form, [key]: event.target.value })

  const submit = async (path, payload, fallback) => {
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post(path, payload)
      onAuthenticated(data)
    } catch (err) {
      setError(errorMessage(err, fallback))
      setBusy(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (isMigration) {
      submit('/auth/migrate', {
        email: form.email.trim(),
        username: form.username.trim(),
        password: form.password,
      }, 'Could not migrate your account. Check your old email and password.')
    } else if (isRegister) {
      submit('/auth/register', {
        username: form.username.trim(),
        password: form.password,
      }, 'Could not create your account. Check your username and password.')
    } else {
      submit('/auth/login', {
        username: form.username.trim(),
        password: form.password,
      }, 'Could not sign you in.')
    }
  }

  const title = isMigration ? 'Move your existing account' : isRegister ? 'Create your account' : 'Welcome back'

  return (
    <main className="flex min-h-screen items-center justify-center bg-parchment px-6 py-10 font-body text-sepia">
      <div className="w-full max-w-md space-y-6 rounded-md border border-gold/70 bg-surface/70 p-8 shadow-card">
        <div className="text-center">
          <img src="/chapter-and-chat-logo.png" alt="Chapter and Chat" className="brand-mark mx-auto h-20 object-contain" />
          <h1 className="mt-3 font-display text-3xl">{title}</h1>
          <p className="text-sm text-sepia/70">
            {isMigration
              ? 'Enter your old email and password once, then choose the username you will use from now on.'
              : isRegister
                ? 'Create an account with just a username and password.'
                : 'Sign in with your username and password, or explore the shared demo.'}
          </p>
        </div>

        {error && <Notice>{error}</Notice>}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {isMigration && (
            <Field id="authEmail" label="Old email (one-time migration)">
              <input id="authEmail" type="email" required className={inputClass} value={form.email}
                onChange={update('email')} autoComplete="email" />
            </Field>
          )}
          {(isRegister || isMigration) && (
            <Field id="authUsername" label="Choose a username">
              <input id="authUsername" required minLength={3} maxLength={32} pattern="[A-Za-z0-9_]+"
                className={inputClass} value={form.username} onChange={update('username')}
                autoComplete="username" />
            </Field>
          )}
          {!isRegister && !isMigration && (
            <Field id="authUsername" label="Username">
              <input id="authUsername" required minLength={3} maxLength={32} className={inputClass}
                value={form.username} onChange={update('username')} autoComplete="username" />
            </Field>
          )}
          <Field id="authPassword" label={isRegister ? 'Password (min 8 characters)' : 'Password'}>
            <input id="authPassword" type="password" required minLength={isRegister ? 8 : undefined} maxLength={128}
              className={inputClass} value={form.password} onChange={update('password')}
              autoComplete={isRegister ? 'new-password' : 'current-password'} />
          </Field>
          <Button type="submit" disabled={busy} className="w-full">
            {isMigration ? 'Migrate account' : isRegister ? 'Create account' : 'Sign in'}
          </Button>
        </form>

        <div className="flex flex-col items-center gap-2 text-sm">
          {mode !== 'login' && (
            <button type="button" className="text-burgundy underline-offset-4 hover:underline"
              onClick={() => { setMode('login'); setError('') }}>
              Back to sign in
            </button>
          )}
          {mode === 'login' && (
            <>
              <button type="button" className="text-burgundy underline-offset-4 hover:underline"
                onClick={() => { setMode('register'); setError('') }}>
                New here? Create an account
              </button>
              <button type="button" className="text-sepia/70 underline-offset-4 hover:underline"
                onClick={() => { setMode('migrate'); setError('') }}>
                Existing email account? Migrate it
              </button>
            </>
          )}
          <button type="button" disabled={busy} className="text-sepia/70 underline-offset-4 hover:underline"
            onClick={() => submit('/auth/guest', {}, 'Could not open the demo account.')}>
            Continue as guest
          </button>
          <p className="max-w-xs text-center text-xs text-sepia/60">
            Guest mode uses one shared demo profile. Your activity there is visible to other visitors.
          </p>
        </div>
      </div>
    </main>
  )
}
