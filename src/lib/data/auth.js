import { supabase } from '../supabase'

const MESSAGES = [
  [/invalid login credentials/i, 'Email atau password salah.'],
  [/email not confirmed/i, 'Email belum dikonfirmasi. Cek kotak masuk email kamu.'],
  [/user already registered/i, 'Email ini sudah terdaftar. Coba masuk saja.'],
  [/password should be at least (\d+)/i, 'Password minimal 6 karakter.'],
  [/unable to validate email/i, 'Format email tidak valid.'],
  [/email rate limit exceeded/i, 'Terlalu banyak percobaan. Coba lagi beberapa saat lagi.'],
  [/failed to fetch|networkerror/i, 'Tidak dapat menghubungi server. Periksa koneksi internet kamu.'],
]

function translate(message = '') {
  const found = MESSAGES.find(([pattern]) => pattern.test(message))
  return found ? found[1] : message || 'Terjadi kesalahan. Coba lagi.'
}

export function profileFromUser(user) {
  if (!user) return null
  const fallbackName = user.email?.split('@')[0] || 'Pengguna'
  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.name?.trim() || fallbackName,
  }
}

export async function currentUserId() {
  const { data, error } = await supabase.auth.getUser()
  if (error) throw new Error(translate(error.message))
  if (!data.user) throw new Error('Sesi tidak ditemukan. Silakan masuk kembali.')
  return data.user.id
}

export async function getSessionProfile() {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw new Error(translate(error.message))
  return profileFromUser(data.session?.user)
}

export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  })
  if (error) throw new Error(translate(error.message))
  return profileFromUser(data.user)
}

export async function signUp({ name, email, password }) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: { data: { name: name.trim() } },
  })
  if (error) throw new Error(translate(error.message))
  // Bila konfirmasi email aktif di Supabase, session belum terbentuk.
  if (!data.session) return { needsEmailConfirmation: true, email: email.trim().toLowerCase() }
  return profileFromUser(data.user)
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw new Error(translate(error.message))
}

export function onAuthChange(handler) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    handler(profileFromUser(session?.user))
  })
  return () => data.subscription.unsubscribe()
}
