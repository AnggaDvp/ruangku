import { supabase, FILES_BUCKET } from '../supabase'
import { currentUserId } from './auth'

const TABLE = 'folders'

export async function listChildFolders(parentId = null) {
  let query = supabase.from(TABLE).select('id,name,parent_id,created_at').order('name')
  query = parentId ? query.eq('parent_id', parentId) : query.is('parent_id', null)
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data
}

export async function listAllFolders() {
  const { data, error } = await supabase.from(TABLE).select('id,name,parent_id').order('name')
  if (error) throw new Error(error.message)
  return data
}

export async function createFolder({ name, parentId = null }) {
  const userId = await currentUserId()
  const { data, error } = await supabase.from(TABLE)
    .insert({ user_id: userId, name: name.trim(), parent_id: parentId })
    .select('id,name,parent_id,created_at')
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function renameFolder(id, name) {
  const { error } = await supabase.from(TABLE).update({ name: name.trim() }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function moveFolder(id, parentId) {
  if (id === parentId) throw new Error('Folder tidak bisa dipindahkan ke dalam dirinya sendiri.')
  const { error } = await supabase.from(TABLE).update({ parent_id: parentId }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function folderTrail(folderId) {
  if (!folderId) return []
  const byId = new Map((await listAllFolders()).map(folder => [folder.id, folder]))
  const trail = []
  let cursor = byId.get(folderId)
  let guard = 0
  while (cursor && guard < 50) {
    trail.unshift({ id: cursor.id, name: cursor.name })
    cursor = cursor.parent_id ? byId.get(cursor.parent_id) : null
    guard += 1
  }
  return trail
}

async function descendantFolderIds(folderId) {
  const childrenOf = new Map()
  for (const folder of await listAllFolders()) {
    const key = folder.parent_id || 'root'
    if (!childrenOf.has(key)) childrenOf.set(key, [])
    childrenOf.get(key).push(folder.id)
  }
  const ids = [folderId]
  for (let i = 0; i < ids.length; i += 1) {
    ids.push(...(childrenOf.get(ids[i]) || []))
  }
  return ids
}

// Menghapus folder beserta seluruh subfolder dan file di dalamnya.
export async function deleteFolderDeep(folderId) {
  const ids = await descendantFolderIds(folderId)

  const { data: files, error: findError } = await supabase
    .from('files').select('id,storage_path').in('folder_id', ids)
  if (findError) throw new Error(findError.message)

  if (files?.length) {
    const { error: storageError } = await supabase.storage
      .from(FILES_BUCKET).remove(files.map(file => file.storage_path))
    if (storageError) throw new Error(storageError.message)

    const { error: fileError } = await supabase
      .from('files').delete().in('id', files.map(file => file.id))
    if (fileError) throw new Error(fileError.message)
  }

  const { error } = await supabase.from(TABLE).delete().in('id', ids)
  if (error) throw new Error(error.message)
  return ids.length
}
