import { supabase } from '../supabase'
import { currentUserId } from './auth'

const TABLE = 'transactions'
const COLUMNS = 'id,type,amount,note,category,date,created_at'

function monthRange(month) {
  const [year, monthNumber] = month.split('-').map(Number)
  const lastDay = new Date(year, monthNumber, 0).getDate()
  return {
    start: `${month}-01`,
    end: `${month}-${String(lastDay).padStart(2, '0')}`,
  }
}

export async function listTransactionsByMonth(month) {
  const { start, end } = monthRange(month)
  const { data, error } = await supabase.from(TABLE)
    .select(COLUMNS)
    .gte('date', start).lte('date', end)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data
}

export async function listRecentTransactions(limit = 4) {
  const { data, error } = await supabase.from(TABLE)
    .select(COLUMNS)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return data
}

export async function createTransaction({ type, amount, note, category, date }) {
  const userId = await currentUserId()
  const { data, error } = await supabase.from(TABLE)
    .insert({ user_id: userId, type, amount, note: note.trim(), category, date })
    .select(COLUMNS).single()
  if (error) throw new Error(error.message)
  return data
}

export async function updateTransaction(id, { type, amount, note, category, date }) {
  const { data, error } = await supabase.from(TABLE)
    .update({ type, amount, note: note.trim(), category, date })
    .eq('id', id).select(COLUMNS).single()
  if (error) throw new Error(error.message)
  return data
}

export async function deleteTransaction(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export function summarize(transactions) {
  const income = transactions
    .filter(item => item.type === 'in')
    .reduce((total, item) => total + Number(item.amount), 0)
  const expense = transactions
    .filter(item => item.type === 'out')
    .reduce((total, item) => total + Number(item.amount), 0)
  return { income, expense, balance: income - expense }
}
