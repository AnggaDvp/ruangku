import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, CalendarDays, Check, Folder, HardDrive, ListChecks, Plus,
  TrendingDown, TrendingUp, Wallet,
} from 'lucide-react'
import PageHeading from '../components/PageHeading'
import StatCard from '../components/StatCard'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/Toast'
import { countActiveFiles, storageUsage } from '../lib/data/files'
import { listRecentTransactions, listTransactionsByMonth, summarize } from '../lib/data/finance'
import { listTasksByDate, setTaskDone } from '../lib/data/tasks'
import { currentMonthISO, dateLabel, formatBytes, money, monthLabel, todayISO } from '../lib/format'

function TransactionRow({ transaction }) {
  const isIncome = transaction.type === 'in'
  return <div className="transaction-row">
    <div className={`transaction-symbol ${isIncome ? 'income' : 'expense'}`}>
      {isIncome ? <TrendingUp size={17}/> : <TrendingDown size={17}/>}
    </div>
    <div className="transaction-info">
      <strong>{transaction.note}</strong>
      <span>{dateLabel(transaction.date)} · {transaction.category}</span>
    </div>
    <div className={`transaction-value ${isIncome ? 'positive' : 'negative'}`}>
      {isIncome ? '+' : '−'}{money(transaction.amount)}
    </div>
  </div>
}

export default function DashboardPage({ user }) {
  const notify = useToast()
  const [state, setState] = useState({ transactions: [], tasks: [], recent: [], fileCount: 0, usage: 0 })
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const [transactions, tasks, fileCount, usage, recent] = await Promise.all([
        listTransactionsByMonth(currentMonthISO()),
        listTasksByDate(todayISO()),
        countActiveFiles(),
        storageUsage(),
        listRecentTransactions(4),
      ])
      setState({ transactions, tasks, recent, fileCount, usage })
    } catch (err) {
      notify(err.message)
    } finally {
      setLoading(false)
    }
  }, [notify])

  useEffect(() => { load() }, [load])

  async function toggleTask(task) {
    const nextDone = !task.done
    setState(current => ({
      ...current,
      tasks: current.tasks.map(row => row.id === task.id ? { ...row, done: nextDone } : row),
    }))
    try {
      await setTaskDone(task.id, nextDone)
    } catch (err) {
      setState(current => ({
        ...current,
        tasks: current.tasks.map(row => row.id === task.id ? { ...row, done: task.done } : row),
      }))
      notify(err.message)
    }
  }

  const totals = summarize(state.transactions)
  const doneCount = state.tasks.filter(task => task.done).length
  const firstName = user?.name?.split(' ')[0] || 'Pengguna'

  return <>
    <PageHeading
      eyebrow="BERANDA"
      title={`Hai, ${firstName}!`}
      description="Selamat datang di ruang pribadimu. Yuk, cek aktivitas hari ini."
      action={<div className="today-chip">
        <CalendarDays size={15}/>
        {new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}
      </div>}
    />

    <section className="welcome-banner">
      <div>
        <span className="banner-kicker">RUANGKU PERSONAL</span>
        <h2>Pelan-pelan, yang penting<br className="desktop-break"/> semua jadi lebih teratur.</h2>
        <p>Mulai dari satu hal kecil hari ini.</p>
      </div>
    </section>

    <div className="section-title-row">
      <div>
        <h2>Ringkasan keuangan</h2>
        <p>{monthLabel()} · berdasarkan transaksi yang dicatat</p>
      </div>
      <Link className="text-button" to="/finance">Lihat detail <ArrowRight size={15}/></Link>
    </div>

    <section className="stats-grid">
      <StatCard label="Saldo saat ini" value={money(totals.balance)} icon={Wallet} tone="blue" caption="Masuk dikurangi keluar"/>
      <StatCard label="Total pemasukan" value={money(totals.income)} icon={TrendingUp} tone="green" caption="Bulan ini"/>
      <StatCard label="Total pengeluaran" value={money(totals.expense)} icon={TrendingDown} tone="orange" caption="Bulan ini"/>
    </section>

    <div className="storage-card">
      <div className="storage-icon"><HardDrive size={22}/></div>
      <div>
        <strong>{state.fileCount} file tersimpan</strong>
        <span>{loading ? 'Menghitung ukuran…' : `Total ${formatBytes(state.usage)} di ruang penyimpananmu.`}</span>
      </div>
      <Link className="text-button" to="/files">Kelola <ArrowRight size={14}/></Link>
    </div>

    <section className="dashboard-grid">
      <div className="surface-card recent-card">
        <div className="card-heading">
          <div><h2>Transaksi terbaru</h2><p>Catatan keuangan terakhir</p></div>
          <Link className="icon-button subtle" to="/finance" aria-label="Buka keuangan"><ArrowRight size={18}/></Link>
        </div>
        {state.recent.length
          ? <div className="transaction-list compact-list">
              {state.recent.map(item => <TransactionRow key={item.id} transaction={item}/>)}
            </div>
          : <EmptyState icon={Wallet} title="Belum ada transaksi" text="Catat pemasukan atau pengeluaran pertamamu."/>}
        <Link className="button button-secondary button-full lower-action" to="/finance"><Plus size={16}/> Tambah transaksi</Link>
      </div>

      <div className="surface-card tasks-card">
        <div className="card-heading">
          <div><h2>Aktivitas hari ini</h2><p>{doneCount} dari {state.tasks.length} kegiatan selesai</p></div>
          <Link className="icon-button subtle" to="/tasks" aria-label="Buka to-do list"><ArrowRight size={18}/></Link>
        </div>
        <div className="task-progress">
          <div style={{ width: `${state.tasks.length ? (doneCount / state.tasks.length) * 100 : 0}%` }}/>
        </div>
        {state.tasks.length
          ? <div className="task-list">
              {state.tasks.slice(0, 4).map(task => <label key={task.id} className={`task-row ${task.done ? 'completed' : ''}`}>
                <input type="checkbox" checked={task.done} onChange={() => toggleTask(task)}/>
                <span className="custom-check"><Check size={12}/></span>
                <span>{task.title}</span>
              </label>)}
            </div>
          : <EmptyState icon={ListChecks} title="Belum ada kegiatan hari ini" text="Tulis kegiatanmu di halaman To-Do List."/>}
        <Link className="text-button all-tasks" to="/tasks">Buka daftar tugas <ArrowRight size={15}/></Link>
      </div>
    </section>

    <div className="quick-actions">
      <Link to="/files">
        <span className="quick-icon purple"><Folder size={18}/></span>
        <span><strong>Simpan file</strong><small>Kelola dokumenmu</small></span>
        <ArrowRight size={16}/>
      </Link>
      <Link to="/tasks">
        <span className="quick-icon mint"><ListChecks size={18}/></span>
        <span><strong>Atur aktivitas</strong><small>Buat checklist harian</small></span>
        <ArrowRight size={16}/>
      </Link>
    </div>
  </>
}
