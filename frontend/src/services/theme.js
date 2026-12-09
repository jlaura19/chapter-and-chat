export function applyTheme() {
  document.documentElement.dataset.theme = 'light'
}

export function initTheme() {
  localStorage.removeItem('CHAPTER_CHAT_THEME')
  applyTheme()
}
