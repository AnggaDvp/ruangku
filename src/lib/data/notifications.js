import { countTrashedFiles, listRecentFiles, storageUsage } from './files'
import { listRecentTransactions } from './finance'
import { listTasksByDate } from './tasks'
import { formatBytes, money, todayISO } from '../format'

// Acuan tampilan saja: kuota penyimpanan gratis Supabase adalah 1 GB.
const STORAGE_QUOTA_BYTES = 1024 ** 3

export async function loadNotifications({ fileLimit = 5, transactionLimit = 5 } = {}) {
  const [tasks, files, transactions, trashCount, usage] = await Promise.all([
    listTasksByDate(todayISO()),
    listRecentFiles(fileLimit),
    listRecentTransactions(transactionLimit),
    countTrashedFiles(),
    storageUsage(),
  ])

  const openTasks = tasks.filter(task => !task.done)
  const items = []

  for (const task of openTasks) {
    items.push({
      id: `task-${task.id}`,
      type: 'task',
      title: task.title,
      description: 'Tugas hari ini belum diselesaikan',
      to: '/tasks',
      time: task.created_at,
    })
  }

  if (trashCount > 0) {
    items.push({
      id: 'trash',
      type: 'trash',
      title: `${trashCount} file di Recycle Bin`,
      description: 'Pulihkan atau hapus permanen agar ruang tidak menumpuk.',
      to: '/files',
      time: null,
    })
  }

  items.push({
    id: 'storage',
    type: 'storage',
    title: `Penyimpanan terpakai ${formatBytes(usage)}`,
    description: `${Math.round((usage / STORAGE_QUOTA_BYTES) * 100)}% dari kuota 1 GB`,
    to: '/files',
    time: null,
  })

  for (const file of files) {
    items.push({
      id: `file-${file.id}`,
      type: 'file',
      title: file.name,
      description: `${file.category} · ${formatBytes(file.size_bytes)}`,
      to: '/files',
      time: file.created_at,
    })
  }

  for (const transaction of transactions) {
    items.push({
      id: `transaction-${transaction.id}`,
      type: 'finance',
      direction: transaction.type,
      title: `${transaction.type === 'in' ? 'Pemasukan' : 'Pengeluaran'} ${money(transaction.amount)}`,
      description: transaction.note,
      to: '/finance',
      time: transaction.created_at,
    })
  }

  return {
    items,
    tasks: openTasks,
    files,
    transactions,
    trashCount,
    usage,
    actionable: openTasks.length + (trashCount > 0 ? 1 : 0),
  }
}
