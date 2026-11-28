import { supabase } from '../supabase'
import { currentUserId } from './auth'

const TABLE = 'tasks'

export async function listTasksByDate(date) {
  const { data, error } = await supabase.from(TABLE)
    .select('id,title,note,done,due_date,created_at')
    .eq('due_date', date)
    .order('created_at', { ascending: true })
  if (error) throw new Error(error.message)
  return data
}

export async function listTasks() {
  const { data, error } = await supabase.from(TABLE)
    .select('id,title,note,done,due_date,created_at')
    .order('due_date', { ascending: false })
    .order('created_at', { ascending: true })
  if (error) throw new Error(error.message)
  return data
}

export async function createTask({ title, dueDate, note = null }) {
  const userId = await currentUserId()
  const { data, error } = await supabase.from(TABLE)
    .insert({ user_id: userId, title: title.trim(), due_date: dueDate, note })
    .select('id,title,note,done,due_date,created_at')
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function setTaskDone(id, done) {
  const { error } = await supabase.from(TABLE).update({ done }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deleteTask(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw new Error(error.message)
}
