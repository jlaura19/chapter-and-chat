import { useEffect, useState } from 'react'
import AppHeader from '../components/AppHeader'
import { Avatar, Button, Card, Container, Field, Notice, Page, SectionTitle, inputClass } from '../components/ui'
import api from '../services/api'
import { errorMessage } from '../services/errors'
import { clearToken } from '../services/session'
import { BROWSER_PREVIEW } from '../services/api'

export default function ProfilePage() {
  const [profile, setProfile] = useState(null)
  const [username, setUsername] = useState('')
  const [deletePassword, setDeletePassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const isDemo = BROWSER_PREVIEW || profile?.username === 'demo_reader'

  useEffect(() => {
    api.get('/profile')
      .then((response) => {
        setProfile(response.data)
        setUsername(response.data.username)
      })
      .catch((err) => setError(errorMessage(err, 'Could not load your profile.')))
  }, [])

  const handleSave = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const response = await api.put('/profile', { username: username.trim() })
      setProfile(response.data)
      setUsername(response.data.username)
      setNotice('Username saved.')
    } catch (err) {
      setError(errorMessage(err, 'Could not save your username.'))
    } finally {
      setSaving(false)
    }
  }

  const handleAvatar = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }
    const body = new FormData()
    body.append('avatar', file)
    setError('')
    try {
      const response = await api.post('/profile/avatar', body)
      setProfile(response.data)
      setNotice('Profile picture updated.')
    } catch (err) {
      setError(errorMessage(err, 'Could not upload that image.'))
    }
  }

  const handleRemoveAvatar = async () => {
    setError('')
    try {
      const response = await api.delete('/profile/avatar')
      setProfile(response.data)
      setNotice('Profile picture removed.')
    } catch (err) {
      setError(errorMessage(err, 'Could not remove your profile picture.'))
    }
  }

  const handleDeleteAccount = async (event) => {
    event.preventDefault()
    if (!window.confirm('Delete your account and its associated books, posts, and club activity? This cannot be undone.')) {
      return
    }
    setError('')
    try {
      await api.delete('/profile', { data: { password: deletePassword } })
      clearToken()
      window.dispatchEvent(new Event('chapter-chat:session-expired'))
    } catch (err) {
      setError(errorMessage(err, 'Could not delete your account.'))
    }
  }

  return (
    <Page>
      <AppHeader title="My Profile" subtitle="Username and profile picture" />
      <Container>
        {error && <Notice>{error}</Notice>}
        {notice && <Notice tone="info">{notice}</Notice>}

        {!profile ? (
          !error && <p className="italic text-sepia/70">Loading your profile…</p>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
            <Card className="flex flex-col items-center gap-4 text-center">
              <Avatar user={profile} size="lg" />
              <p className="font-display text-xl">@{profile.username}</p>
              {isDemo ? (
                <p className="text-sm text-sepia/70">
                  {BROWSER_PREVIEW ? 'This preview profile stays in this browser.' : 'This shared profile is read-only.'}
                </p>
              ) : (
                <>
                  <label className="cursor-pointer rounded-sm border border-gold px-4 py-2 font-display hover:border-burgundy">
                    Upload profile picture
                    <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" className="sr-only"
                      onChange={handleAvatar} />
                  </label>
                  {profile.avatarUrl && (
                    <Button variant="ghost" onClick={handleRemoveAvatar}>Remove profile picture</Button>
                  )}
                </>
              )}
            </Card>

            <div className="space-y-8">
              {!isDemo && (
                <Card>
                  <SectionTitle>Account identity</SectionTitle>
                  <form className="space-y-4" onSubmit={handleSave}>
                    <Field id="profileUsername" label="Username">
                      <input id="profileUsername" required minLength={3} maxLength={32}
                        pattern="[A-Za-z0-9_]+" className={inputClass} value={username}
                        onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
                    </Field>
                    <p className="text-xs text-sepia/70">Use 3–32 letters, numbers, or underscores.</p>
                    <Button type="submit" disabled={saving}>Save username</Button>
                  </form>
                </Card>
              )}

              {!isDemo && (
                <Card>
                  <SectionTitle>Delete account</SectionTitle>
                  <p className="mb-4 text-sm text-sepia/70">
                    This permanently deletes your account, profile picture, and content linked to it.
                  </p>
                  <form className="space-y-4" onSubmit={handleDeleteAccount}>
                    <Field id="deletePassword" label="Confirm with your password">
                      <input id="deletePassword" type="password" required maxLength={128}
                        className={inputClass} value={deletePassword}
                        onChange={(event) => setDeletePassword(event.target.value)}
                        autoComplete="current-password" />
                    </Field>
                    <Button type="submit" variant="danger">Delete my account</Button>
                  </form>
                </Card>
              )}
            </div>
          </div>
        )}
      </Container>
    </Page>
  )
}
