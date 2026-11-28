import { supabase, FILES_BUCKET, MAX_FILE_BYTES } from '../supabase'
import { categoryForFile, fileExtension, formatBytes } from '../format'
import { currentUserId } from './auth'

const TABLE = 'files'
const COLUMNS = 'id,name,folder_id,storage_path,mime_type,size_bytes,category,deleted_at,created_at,updated_at'

function validateFile(file) {
  if (!file) throw new Error('Tidak ada file yang dipilih.')
  if (file.size === 0) throw new Error('File kosong tidak dapat diunggah.')
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(`Ukuran file melebihi batas ${formatBytes(MAX_FILE_BYTES)}.`)
  }
}

export async function listFiles({ folderId = null, mode = 'active', search = '', category = 'all' } = {}) {
  let query = supabase.from(TABLE).select(COLUMNS)

  if (mode === 'trash') {
    query = query.not('deleted_at', 'is', null).order('deleted_at', { ascending: false })
  } else {
    query = query.is('deleted_at', null).order('created_at', { ascending: false })
    query = folderId ? query.eq('folder_id', folderId) : query.is('folder_id', null)
  }

  if (category && category !== 'all') query = query.eq('category', category)
  if (search.trim()) query = query.ilike('name', `%${search.trim()}%`)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data
}

export async function listRecentFiles(limit = 5) {
  const { data, error } = await supabase.from(TABLE).select(COLUMNS)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return data
}

export async function uploadFile({ file, folderId = null, category = null }) {
  validateFile(file)
  const userId = await currentUserId()
  const ext = fileExtension(file.name)
  const storagePath = `${userId}/${folderId || 'root'}/${crypto.randomUUID()}${ext ? `.${ext}` : ''}`

  const { error: uploadError } = await supabase.storage.from(FILES_BUCKET).upload(storagePath, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || 'application/octet-stream',
  })
  if (uploadError) throw new Error(uploadError.message)

  const { data, error } = await supabase.from(TABLE).insert({
    user_id: userId,
    folder_id: folderId,
    name: file.name,
    storage_path: storagePath,
    mime_type: file.type || null,
    size_bytes: file.size,
    category: category || categoryForFile(file.name),
  }).select(COLUMNS).single()

  if (error) {
    // Jangan tinggalkan file yatim di storage bila pencatatan metadata gagal.
    await supabase.storage.from(FILES_BUCKET).remove([storagePath])
    throw new Error(error.message)
  }
  return data
}

export async function renameFile(id, name) {
  const trimmed = name.trim()
  const payload = { name: trimmed, category: categoryForFile(trimmed) }
  const { data, error } = await supabase.from(TABLE).update(payload).eq('id', id).select(COLUMNS).single()
  if (error) throw new Error(error.message)
  return data
}

export async function moveFiles(ids, folderId) {
  const { error } = await supabase.from(TABLE).update({ folder_id: folderId }).in('id', ids)
  if (error) throw new Error(error.message)
}

export async function trashFiles(ids) {
  const { error } = await supabase.from(TABLE)
    .update({ deleted_at: new Date().toISOString() }).in('id', ids)
  if (error) throw new Error(error.message)
}

export async function restoreFiles(ids) {
  const { error } = await supabase.from(TABLE).update({ deleted_at: null }).in('id', ids)
  if (error) throw new Error(error.message)
}

export async function deleteFilesForever(ids) {
  const { data, error } = await supabase.from(TABLE).select('id,storage_path').in('id', ids)
  if (error) throw new Error(error.message)
  if (!data?.length) return 0

  const { error: storageError } = await supabase.storage
    .from(FILES_BUCKET).remove(data.map(file => file.storage_path))
  if (storageError) throw new Error(storageError.message)

  const { error: deleteError } = await supabase.from(TABLE).delete().in('id', ids)
  if (deleteError) throw new Error(deleteError.message)
  return data.length
}

export async function emptyTrash() {
  const { data, error } = await supabase.from(TABLE).select('id').not('deleted_at', 'is', null)
  if (error) throw new Error(error.message)
  if (!data?.length) return 0
  return deleteFilesForever(data.map(row => row.id))
}

export async function countActiveFiles() {
  const { count, error } = await supabase
    .from(TABLE).select('id', { count: 'exact', head: true }).is('deleted_at', null)
  if (error) throw new Error(error.message)
  return count || 0
}

export async function countTrashedFiles() {
  const { count, error } = await supabase
    .from(TABLE).select('id', { count: 'exact', head: true }).not('deleted_at', 'is', null)
  if (error) throw new Error(error.message)
  return count || 0
}

export async function storageUsage() {
  const { data, error } = await supabase.from(TABLE).select('size_bytes').is('deleted_at', null)
  if (error) throw new Error(error.message)
  return (data || []).reduce((total, row) => total + Number(row.size_bytes || 0), 0)
}

export async function createPreviewUrl(file, expiresIn = 3600) {
  const { data, error } = await supabase.storage
    .from(FILES_BUCKET).createSignedUrl(file.storage_path, expiresIn)
  if (error) throw new Error(error.message)
  return data.signedUrl
}

export async function readTextFile(file, maxBytes = 512 * 1024) {
  const { data, error } = await supabase.storage.from(FILES_BUCKET).download(file.storage_path)
  if (error) throw new Error(error.message)
  return data.slice(0, maxBytes).text()
}

export async function downloadFile(file) {
  const { data, error } = await supabase.storage.from(FILES_BUCKET).download(file.storage_path)
  if (error) throw new Error(error.message)

  const url = URL.createObjectURL(data)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
