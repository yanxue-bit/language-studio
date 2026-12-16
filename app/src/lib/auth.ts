import type { LearnerProfile } from '@/lib/profile'
import type { StudyProgress } from '@/types/study'

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://bfszydxfpbu6w.kimi.site').replace(/\/$/, '')
export const ADMIN_BOOTSTRAP_URL = `${API_BASE_URL}/api/admin/bootstrap`

const USER_TOKEN_KEY = 'hangeul-user-token'
const ADMIN_TOKEN_KEY = 'hangeul-admin-token'

export interface UserAccount extends LearnerProfile {
  id: string
  username: string
  nameSource: 'manual' | 'pinyin'
  pinyin?: string
  createdAt: string
  lastSeenAt: string
  lastPage: string
}

export interface AdminAccount {
  id: string
  username: string
}

export interface AdminUser extends UserAccount {
  online: boolean
  recoveryCode: string
  studySecondsToday: number
  vocabKnown: number
  grammarDone: number
  topikAnswered: number
}

export interface StudyActivity {
  id: string
  userId: string
  type: string
  page: string
  summary: string
  createdAt: string
}

export type FeedbackCategory = 'info_error' | 'usability' | 'bug'

export interface UserFeedback {
  id: string
  userId: string
  category: FeedbackCategory
  message: string
  status: 'pending'
  createdAt: string
}

export interface AdminFeedback extends UserFeedback {
  user: Pick<UserAccount, 'id' | 'username' | 'koreanName' | 'avatar'>
}

export class ApiError extends Error {
  status: number
  code: string

  constructor(message: string, status = 0, code = 'NETWORK_ERROR') {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

async function request<T>(path: string, options: {
  method?: string
  body?: unknown
  token?: string | null
} = {}): Promise<T> {
  const headers: Record<string, string> = {}
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  if (options.token) headers.Authorization = `Bearer ${options.token}`

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
  } catch {
    throw new ApiError('暂时无法连接学习服务，请检查网络后重试。')
  }

  if (response.status === 204) return undefined as T
  const text = await response.text()
  let data: unknown = null
  if (text) {
    try { data = JSON.parse(text) } catch { data = null }
  }
  if (!response.ok) {
    const envelope = data as { error?: { code?: string; message?: string } } | null
    throw new ApiError(envelope?.error?.message || `请求失败（${response.status}）`, response.status, envelope?.error?.code || 'REQUEST_FAILED')
  }
  return data as T
}

function readStorage(storage: Storage, key: string) {
  try { return storage.getItem(key) } catch { return null }
}

export function getUserToken() {
  return readStorage(window.localStorage, USER_TOKEN_KEY)
}

export function saveUserToken(token: string) {
  window.localStorage.setItem(USER_TOKEN_KEY, token)
}

export function clearUserToken() {
  try { window.localStorage.removeItem(USER_TOKEN_KEY) } catch { /* Storage may be unavailable. */ }
}

export function getAdminToken() {
  return readStorage(window.sessionStorage, ADMIN_TOKEN_KEY)
}

export function saveAdminToken(token: string) {
  window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token)
}

export function clearAdminToken() {
  try { window.sessionStorage.removeItem(ADMIN_TOKEN_KEY) } catch { /* Storage may be unavailable. */ }
}

export interface RegistrationInput {
  username: string
  password: string
  koreanName: string
  nameSource: 'manual' | 'pinyin'
  pinyin?: string
  avatar?: string
  favoriteKpop?: string
  favoriteDrama?: string
  favoriteFood?: string
}

export async function registerUser(input: RegistrationInput) {
  const result = await request<{ token: string; user: UserAccount }>('/api/auth/register', { method: 'POST', body: input })
  saveUserToken(result.token)
  return result
}

export async function loginUser(username: string, password: string) {
  const result = await request<{ token: string; user: UserAccount }>('/api/auth/login', { method: 'POST', body: { username, password } })
  saveUserToken(result.token)
  return result
}

export async function logoutUser() {
  const token = getUserToken()
  try {
    if (token) await request<void>('/api/auth/logout', { method: 'POST', token })
  } finally {
    clearUserToken()
  }
}

export async function getCurrentUser() {
  return request<{ user: UserAccount }>('/api/auth/me', { token: getUserToken() })
}

export async function recoverUser(username: string, recoveryCode: string, newPassword: string) {
  return request<{ ok: true; recoveryCodeRotated: true }>('/api/auth/recover', {
    method: 'POST', body: { username, recoveryCode, newPassword },
  })
}

export async function updateProfile(profile: LearnerProfile) {
  return request<{ user: UserAccount }>('/api/me/profile', { method: 'PATCH', token: getUserToken(), body: profile })
}

export async function getStudyProgress() {
  return request<{ progress: StudyProgress }>('/api/me/progress', { token: getUserToken() })
}

export async function saveStudyProgress(progress: StudyProgress) {
  return request<{ progress: StudyProgress }>('/api/me/progress', { method: 'PUT', token: getUserToken(), body: { progress } })
}

export async function sendHeartbeat(page: string, localDate: string) {
  return request<{ online: true; lastSeenAt: string }>('/api/me/heartbeat', {
    method: 'POST', token: getUserToken(), body: { page, localDate },
  })
}

export async function recordStudyActivity(type: string, page: string, summary: string) {
  return request<{ activity: StudyActivity }>('/api/me/activity', {
    method: 'POST', token: getUserToken(), body: { type, page, summary: summary.slice(0, 200) },
  })
}

export async function loginAdmin(username: string, password: string) {
  const result = await request<{ token: string; admin: AdminAccount }>('/api/admin/login', {
    method: 'POST', body: { username, password },
  })
  saveAdminToken(result.token)
  return result
}

export async function getCurrentAdmin() {
  return request<{ admin: AdminAccount }>('/api/admin/me', { token: getAdminToken() })
}

export async function logoutAdmin() {
  const token = getAdminToken()
  try {
    if (token) await request<void>('/api/admin/logout', { method: 'POST', token })
  } finally {
    clearAdminToken()
  }
}

export async function getAdminOverview() {
  return request<{ totalUsers: number; onlineUsers: number; activeToday: number; lastUpdatedAt: string }>('/api/admin/overview', { token: getAdminToken() })
}

export async function getAdminUsers(query: string, status: 'all' | 'online' | 'offline') {
  const params = new URLSearchParams({ query, status, page: '1', pageSize: '50' })
  return request<{ users: AdminUser[]; pagination: { page: number; pageSize: number; total: number } }>(`/api/admin/users?${params}`, { token: getAdminToken() })
}

export async function getAdminUserDetail(id: string) {
  return request<{ user: AdminUser; progress: StudyProgress; activities: StudyActivity[] }>(`/api/admin/users/${encodeURIComponent(id)}`, { token: getAdminToken() })
}

export async function regenerateRecoveryCode(id: string) {
  return request<{ recoveryCode: string }>(`/api/admin/users/${encodeURIComponent(id)}/recovery-code`, {
    method: 'POST', token: getAdminToken(),
  })
}

export async function submitFeedback(category: FeedbackCategory, message: string) {
  return request<{ feedback: UserFeedback }>('/api/me/feedback', {
    method: 'POST', token: getUserToken(), body: { category, message: message.trim() },
  })
}

export async function getAdminFeedback() {
  const params = new URLSearchParams({ status: 'pending', page: '1', pageSize: '100' })
  return request<{ feedback: AdminFeedback[]; pagination: { page: number; pageSize: number; total: number } }>(`/api/admin/feedback?${params}`, { token: getAdminToken() })
}
