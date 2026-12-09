export const TOKEN_KEY = 'CHAPTER_CHAT_TOKEN'
export const USERNAME_KEY = 'CHAPTER_CHAT_USERNAME'
const LEGACY_TOKEN_KEY = 'USIU_BOOKCLUB_TOKEN'
const LEGACY_USERNAME_KEY = 'USIU_BOOKCLUB_USERNAME'
const LEGACY_GUEST_ID_KEY = 'CHAPTER_CHAT_GUEST_ID'

export function getToken() {
  localStorage.removeItem(LEGACY_GUEST_ID_KEY)
  return localStorage.getItem(TOKEN_KEY)
}

export function getCurrentUsername() {
  return localStorage.getItem(USERNAME_KEY)
}

export function setSession({ accessToken, user }) {
  localStorage.setItem(TOKEN_KEY, accessToken)
  localStorage.setItem(USERNAME_KEY, user.username)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USERNAME_KEY)
  localStorage.removeItem(LEGACY_TOKEN_KEY)
  localStorage.removeItem(LEGACY_USERNAME_KEY)
  localStorage.removeItem(LEGACY_GUEST_ID_KEY)
}
