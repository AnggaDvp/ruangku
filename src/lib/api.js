const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '')

async function request(path, options = {}) {
  const token = localStorage.getItem('ruangku_api_token')
  const response = await fetch(`${API_URL}/api${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = data.message || data.errors && Object.values(data.errors).flat()[0] || 'Permintaan gagal.'
    throw new Error(message)
  }
  return data
}

export function hasApiConfig() {
  return Boolean(API_URL)
}

export async function registerAccount(payload) {
  return request('/register', { method: 'POST', body: JSON.stringify(payload) })
}

export async function loginAccount(payload) {
  return request('/login', { method: 'POST', body: JSON.stringify(payload) })
}

export async function logoutAccount() {
  return request('/logout', { method: 'POST' })
}

export async function fetchCurrentUser() {
  return request('/me')
}
