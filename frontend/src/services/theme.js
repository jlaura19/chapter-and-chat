const THEME_KEY = 'bookclub.theme'
const LEGACY_THEME_KEY = 'CHAPTER_CHAT_THEME'
const THEMES = ['LIGHT', 'DARK', 'SYSTEM']
const systemTheme = window.matchMedia?.('(prefers-color-scheme: dark)') ?? null
let listeningForSystemTheme = false

export function getThemePreference() {
  const savedTheme = localStorage.getItem(THEME_KEY) || localStorage.getItem(LEGACY_THEME_KEY)
  return THEMES.includes(savedTheme) ? savedTheme : 'LIGHT'
}

export function applyTheme(preference = getThemePreference()) {
  const theme = THEMES.includes(preference) ? preference : 'LIGHT'
  localStorage.setItem(THEME_KEY, theme)
  const prefersDark = theme === 'DARK' || (theme === 'SYSTEM' && systemTheme?.matches)
  document.documentElement.dataset.theme = prefersDark ? 'dark' : 'light'
}

export function initTheme() {
  applyTheme()
  if (systemTheme && !listeningForSystemTheme) {
    systemTheme.addEventListener('change', () => {
      if (getThemePreference() === 'SYSTEM') applyTheme('SYSTEM')
    })
    listeningForSystemTheme = true
  }
}
