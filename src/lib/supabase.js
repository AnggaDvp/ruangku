import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
// Menerima penamaan lama (anon key) maupun baru (publishable key) dari dashboard Supabase.
const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

export const FILES_BUCKET = 'ruangku-files'

// Batas ini harus sama dengan file_size_limit pada bucket di Supabase.
export const MAX_FILE_BYTES = 25 * 1024 * 1024

// Format yang didukung sesuai spesifikasi. Nilai kosong berarti semua tipe diizinkan.
export const ALLOWED_EXTENSIONS = [
  'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
  'jpg', 'jpeg', 'png', 'webp', 'gif', 'txt', 'csv', 'zip',
]
