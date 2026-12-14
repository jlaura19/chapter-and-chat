import { getCurrentUsername } from './session'
import { getThemePreference } from './theme'

export const PROFILE_SETTINGS_UPDATED_EVENT = 'chapter-chat:profile-settings-updated'
export const PROFILE_GENRES = [
  'Fiction', 'Non-fiction', 'Fantasy', 'Sci-Fi', 'Mystery', 'Romance',
  'Biography', 'History', 'Self-help', 'Poetry', 'Business', 'Science',
]
export const PROFILE_THEMES = [
  { value: 'LIGHT', label: 'Light' },
  { value: 'DARK', label: 'Dark' },
  { value: 'SYSTEM', label: 'System' },
]

const PROFILE_SETTINGS_KEY = 'CHAPTER_CHAT_PROFILE_SETTINGS_V1'

export function defaultProfileSettings() {
  return {
    displayName: '',
    bio: '',
    favoriteGenres: [],
    readingGoal: 0,
    themePreference: getThemePreference(),
    notifications: { meetings: true, messages: true, reactions: true },
    showAvatars: true,
  }
}

export function readProfileSettings(username = getCurrentUsername()) {
  const defaults = defaultProfileSettings()
  if (!username) return { settings: defaults, error: '' }

  try {
    const saved = localStorage.getItem(`${PROFILE_SETTINGS_KEY}:${username.toLowerCase()}`)
    if (!saved) return { settings: defaults, error: '' }
    const parsed = JSON.parse(saved)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { settings: defaults, error: 'Saved profile settings are invalid. Save your preferences to replace them.' }
    }

    const readingGoal = Number(parsed.readingGoal)
    return {
      settings: {
        ...defaults,
        displayName: typeof parsed.displayName === 'string' ? parsed.displayName : '',
        bio: typeof parsed.bio === 'string' ? parsed.bio : '',
        favoriteGenres: Array.isArray(parsed.favoriteGenres)
          ? parsed.favoriteGenres.filter((genre) => PROFILE_GENRES.includes(genre))
          : [],
        readingGoal: Number.isFinite(readingGoal) ? Math.min(500, Math.max(0, readingGoal)) : 0,
        themePreference: PROFILE_THEMES.some((theme) => theme.value === parsed.themePreference)
          ? parsed.themePreference
          : defaults.themePreference,
        notifications: {
          meetings: typeof parsed.notifications?.meetings === 'boolean' ? parsed.notifications.meetings : true,
          messages: typeof parsed.notifications?.messages === 'boolean' ? parsed.notifications.messages : true,
          reactions: typeof parsed.notifications?.reactions === 'boolean' ? parsed.notifications.reactions : true,
        },
        showAvatars: typeof parsed.showAvatars === 'boolean' ? parsed.showAvatars : true,
      },
      error: '',
    }
  } catch {
    return { settings: defaults, error: 'Could not read saved profile settings from this browser.' }
  }
}

export function saveProfileSettings(username, settings) {
  localStorage.setItem(`${PROFILE_SETTINGS_KEY}:${username.toLowerCase()}`, JSON.stringify(settings))
  window.dispatchEvent(new CustomEvent(PROFILE_SETTINGS_UPDATED_EVENT, { detail: { username } }))
}

export function isNotificationEnabled(settings, notification) {
  const preferenceByKind = {
    event: 'meetings',
    meeting: 'meetings',
    message: 'messages',
    reaction: 'reactions',
  }
  const preference = preferenceByKind[notification.kind]
  return !preference || settings.notifications[preference]
}
