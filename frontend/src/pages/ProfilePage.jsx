import { useEffect, useState } from 'react'
import AppHeader from '../components/AppHeader'
import { Avatar, Button, Card, Container, Field, Notice, Page, SectionTitle, inputClass } from '../components/ui'
import api, { BROWSER_PREVIEW } from '../services/api'
import { errorMessage } from '../services/errors'
import { clearToken } from '../services/session'
import { applyTheme } from '../services/theme'
import {
  defaultProfileSettings,
  PROFILE_GENRES,
  PROFILE_THEMES,
  readProfileSettings,
  saveProfileSettings,
} from '../services/profileSettings'

function PreferenceToggle({ label, hint, checked, onChange }) {
  return (
    <label className="flex items-center justify-between gap-5 border-b border-gold/40 py-3 last:border-0">
      <span>
        <span className="block font-display">{label}</span>
        <span className="block text-xs text-sepia/70">{hint}</span>
      </span>
      <input
        type="checkbox"
        className="h-4 w-4 accent-burgundy"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  )
}

export default function ProfilePage() {
  const [profile, setProfile] = useState(null)
  const [username, setUsername] = useState('')
  const [settings, setSettings] = useState(defaultProfileSettings)
  const [deletePassword, setDeletePassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [savingSettings, setSavingSettings] = useState(false)
  const isDemo = BROWSER_PREVIEW || profile?.username === 'demo_reader'

  useEffect(() => {
    api.get('/profile')
      .then((response) => {
        setProfile(response.data)
        setUsername(response.data.username)
      })
      .catch((err) => setError(errorMessage(err, 'Could not load your profile.')))
  }, [])

  useEffect(() => {
    if (!profile?.username) return
    const result = readProfileSettings(profile.username)
    setSettings(result.settings)
    if (result.error) setError(result.error)
    try {
      applyTheme(result.settings.themePreference)
    } catch (err) {
      setError(errorMessage(err, 'Could not apply your saved theme.'))
    }
  }, [profile?.username])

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

  const handleSaveSettings = () => {
    if (!profile?.username) return
    setSavingSettings(true)
    setError('')
    setNotice('')
    try {
      saveProfileSettings(profile.username, settings)
      applyTheme(settings.themePreference)
      setNotice('Profile settings saved in this browser.')
    } catch (err) {
      setError(errorMessage(err, 'Could not save your profile settings in this browser.'))
    } finally {
      setSavingSettings(false)
    }
  }

  const handleThemeChange = (themePreference) => {
    setSettings((current) => ({ ...current, themePreference }))
    setError('')
    try {
      applyTheme(themePreference)
    } catch (err) {
      setError(errorMessage(err, 'Could not apply that theme.'))
    }
  }

  const toggleGenre = (genre) => {
    setSettings((current) => ({
      ...current,
      favoriteGenres: current.favoriteGenres.includes(genre)
        ? current.favoriteGenres.filter((favorite) => favorite !== genre)
        : [...current.favoriteGenres, genre],
    }))
  }

  const updateNotification = (key, value) => {
    setSettings((current) => ({
      ...current,
      notifications: { ...current.notifications, [key]: value },
    }))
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
              {settings.displayName && <p className="font-display text-xl">{settings.displayName}</p>}
              <p className="text-sm text-sepia/70">@{profile.username}</p>
              {settings.bio && <p className="max-w-xs text-sm text-sepia/70">{settings.bio}</p>}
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

              <Card>
                <SectionTitle>About you</SectionTitle>
                <div className="space-y-4">
                  <p className="text-sm text-sepia/70">
                    Profile, reading, appearance, notification, and privacy settings are saved in this browser.
                  </p>
                  <Field id="profileDisplayName" label="Display name">
                    <input
                      id="profileDisplayName"
                      maxLength={64}
                      className={inputClass}
                      value={settings.displayName}
                      onChange={(event) => setSettings((current) => ({ ...current, displayName: event.target.value }))}
                    />
                  </Field>
                  <Field id="profileBio" label="Bio">
                    <textarea
                      id="profileBio"
                      rows={3}
                      maxLength={300}
                      className={inputClass}
                      value={settings.bio}
                      onChange={(event) => setSettings((current) => ({ ...current, bio: event.target.value }))}
                      placeholder="Tell the club what you love to read"
                    />
                    <span className="text-xs text-sepia/60">{settings.bio.length}/300</span>
                  </Field>
                  <fieldset>
                    <legend className="mb-2 font-display text-sm uppercase tracking-wide text-sepia/80">Favourite genres</legend>
                    <div className="flex flex-wrap gap-2">
                      {PROFILE_GENRES.map((genre) => {
                        const selected = settings.favoriteGenres.includes(genre)
                        return (
                          <button
                            key={genre}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => toggleGenre(genre)}
                            className={`rounded-full border px-3 py-1.5 text-sm transition ${selected
                              ? 'border-burgundy bg-burgundy text-parchment'
                              : 'border-gold/70 text-sepia/80 hover:border-burgundy'}`}
                          >
                            {genre}
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>
                  <Field id="readingGoal" label="Books to finish this year">
                    <input
                      id="readingGoal"
                      type="number"
                      min="0"
                      max="500"
                      className={inputClass}
                      value={settings.readingGoal}
                      onChange={(event) => setSettings((current) => ({
                        ...current,
                        readingGoal: event.target.value,
                      }))}
                    />
                  </Field>
                </div>
              </Card>

              <Card>
                <SectionTitle>Appearance</SectionTitle>
                <p className="mb-3 text-sm text-sepia/70">Choose how Chapter &amp; Chat looks in this browser.</p>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Theme">
                  {PROFILE_THEMES.map((theme) => {
                    const selected = settings.themePreference === theme.value
                    return (
                      <button
                        key={theme.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={`rounded-full border px-4 py-2 font-display transition ${selected
                          ? 'border-burgundy bg-burgundy text-parchment'
                          : 'border-gold text-sepia hover:border-burgundy'}`}
                        onClick={() => handleThemeChange(theme.value)}
                      >
                        {theme.label}
                      </button>
                    )
                  })}
                </div>
              </Card>

              <Card>
                <SectionTitle>Notifications</SectionTitle>
                <PreferenceToggle
                  label="Meetings"
                  hint="When someone schedules a meeting"
                  checked={settings.notifications.meetings}
                  onChange={(value) => updateNotification('meetings', value)}
                />
                <PreferenceToggle
                  label="Messages"
                  hint="New chat messages"
                  checked={settings.notifications.messages}
                  onChange={(value) => updateNotification('messages', value)}
                />
                <PreferenceToggle
                  label="Reactions"
                  hint="When someone reacts to your messages"
                  checked={settings.notifications.reactions}
                  onChange={(value) => updateNotification('reactions', value)}
                />
              </Card>

              <Card>
                <SectionTitle>Privacy</SectionTitle>
                <PreferenceToggle
                  label="Show profile pictures"
                  hint="Display member photos in club and discussion views"
                  checked={settings.showAvatars}
                  onChange={(value) => setSettings((current) => ({ ...current, showAvatars: value }))}
                />
                <button
                  type="button"
                  className="mt-4 rounded-sm bg-burgundy px-4 py-2 font-display text-parchment hover:bg-burgundy/90 disabled:opacity-50"
                  disabled={savingSettings}
                  onClick={handleSaveSettings}
                >
                  {savingSettings ? 'Saving…' : 'Save all settings'}
                </button>
              </Card>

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
