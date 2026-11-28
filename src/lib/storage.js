const SESSION_KEY = 'ruangku_demo_session'
const FINANCE_PREFIX = 'ruangku_demo_finance_'
const TASK_PREFIX = 'ruangku_demo_tasks_'

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
  } catch {
    return null
  }
}

export function saveSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}

function userKey(prefix, email) {
  return `${prefix}${(email || 'demo').trim().toLowerCase()}`
}

export function getFinance(email) {
  try {
    const value = localStorage.getItem(userKey(FINANCE_PREFIX, email))
    if (value) return JSON.parse(value)
  } catch {
    // Use the starter transactions if local data is unreadable.
  }
  if ((email || '').trim().toLowerCase() !== 'angga@ruangku.local') return []
  return [
    { id: 'seed-1', date: '2026-11-01', type: 'in', amount: 1000000, note: 'Gaji bulanan', category: 'Gaji' },
    { id: 'seed-2', date: '2026-11-02', type: 'out', amount: 25000, note: 'Makan siang', category: 'Makan' },
    { id: 'seed-3', date: '2026-11-03', type: 'in', amount: 100000, note: 'Pemasukan tambahan', category: 'Lainnya' },
    { id: 'seed-4', date: '2026-11-04', type: 'out', amount: 15000, note: 'Transportasi', category: 'Transportasi' },
  ]
}

export function saveFinance(email, transactions) {
  localStorage.setItem(userKey(FINANCE_PREFIX, email), JSON.stringify(transactions))
}

export function getTasks(email) {
  try {
    const value = localStorage.getItem(userKey(TASK_PREFIX, email))
    if (value) return JSON.parse(value)
  } catch {
    // Fall back to demo tasks.
  }
  if ((email || '').trim().toLowerCase() !== 'angga@ruangku.local') return []
  return [
    { id: 'task-1', title: 'Rapikan dokumen', done: false, date: '2026-11-29' },
    { id: 'task-2', title: 'Belajar 30 menit', done: true, date: '2026-11-29' },
    { id: 'task-3', title: 'Catat pengeluaran hari ini', done: false, date: '2026-11-29' },
  ]
}

export function saveTasks(email, tasks) {
  localStorage.setItem(userKey(TASK_PREFIX, email), JSON.stringify(tasks))
}
