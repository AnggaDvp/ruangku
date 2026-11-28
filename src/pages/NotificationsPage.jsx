import { useCallback, useEffect, useState } from 'react'
import { FileText, HardDrive, Inbox, ListChecks, Loader2, RefreshCw, Wallet } from 'lucide-react'
import PageHeading from '../components/PageHeading'
import EmptyState from '../components/EmptyState'
import NotificationItem from '../components/NotificationItem'
import { useToast } from '../components/Toast'
import { loadNotifications } from '../lib/data/notifications'

const GROUPS = [
  { key: 'task', label: 'Tugas hari ini', icon: ListChecks, types: ['task'] },
  { key: 'storage', label: 'Recycle Bin & penyimpanan', icon: HardDrive, types: ['trash', 'storage'] },
  { key: 'file', label: 'File terbaru', icon: FileText, types: ['file'] },
  { key: 'finance', label: 'Transaksi terbaru', icon: Wallet, types: ['finance'] },
]

export default function NotificationsPage() {
  const notify = useToast()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const result = await loadNotifications({ fileLimit: 10, transactionLimit: 10 })
      setItems(result.items)
    } catch (err) {
      notify(err.message)
    } finally {
      setLoading(false)
    }
  }, [notify])

  useEffect(() => { load() }, [load])

  const groups = GROUPS.map(group => ({
    ...group,
    items: items.filter(item => group.types.includes(item.type)),
  }))

  return <>
    <PageHeading
      eyebrow="NOTIFIKASI"
      title="Notifikasi"
      description="Ringkasan aktivitas dan pengingat dari ruang pribadimu."
      action={<button className="button button-secondary" onClick={load} disabled={loading}>
        {loading ? <Loader2 size={14}/> : <RefreshCw size={14}/>} Segarkan
      </button>}
    />

    {loading
      ? <div className="list-loading"><Loader2 size={16}/> Memuat notifikasi…</div>
      : !items.length
        ? <EmptyState icon={Inbox} title="Belum ada notifikasi" text="Semua sudah rapi. Aktivitas baru akan muncul di sini."/>
        : groups.map(group => group.items.length > 0 && <section className="notification-group" key={group.key}>
            <div className="notification-group-head">
              <group.icon size={15}/>
              <h2>{group.label}</h2>
              <span>{group.items.length}</span>
            </div>
            <div className="notification-cards">
              {group.items.map(item => <NotificationItem key={item.id} item={item}/>)}
            </div>
          </section>)}
  </>
}
