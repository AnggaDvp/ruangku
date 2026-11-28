import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownLeft, ArrowDownRight, ArrowLeft, ArrowRight, Bell, CalendarDays,
  Check, CheckCircle2, ChevronDown, CircleHelp, Cloud, FileText, Folder,
  Grid2X2, House, LogOut, Menu, Plus, Search, Settings, ShieldCheck,
  Sparkles, Wallet, X, ListChecks, Upload, UserRound, TrendingDown,
  TrendingUp, MoreHorizontal, Pencil, Trash2, CircleDollarSign,
} from 'lucide-react'
import { clearSession, getFinance, getSession, getTasks, saveFinance, saveSession, saveTasks } from './lib/storage'
import { hasApiConfig, loginAccount, logoutAccount, registerAccount } from './lib/api'

const money = (value) => new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
}).format(value || 0)

const dateLabel = (value) => new Intl.DateTimeFormat('id-ID', {
  day: '2-digit', month: 'short', year: 'numeric',
}).format(new Date(`${value}T00:00:00`))

const todayISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const monthLabel = (date = new Date()) => new Intl.DateTimeFormat('id-ID', {
  month: 'long', year: 'numeric',
}).format(date)

function Brand({ compact = false }) {
  return <div className="brand-lockup">
    <div className="brand-symbol"><Grid2X2 size={19} strokeWidth={2.5} /></div>
    {!compact && <div className="brand-name">Ruang<span>Ku</span></div>}
  </div>
}

const NAV_ITEMS = [
  { id: 'home', label: 'Beranda', icon: House },
  { id: 'files', label: 'File Saya', icon: Folder },
  { id: 'tasks', label: 'To-Do List', icon: ListChecks },
  { id: 'finance', label: 'Keuangan', icon: Wallet },
]

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      let user
      if (hasApiConfig()) {
        const result = mode === 'register'
          ? await registerAccount({ name, email, password, password_confirmation: password })
          : await loginAccount({ email, password })
        if (result.token) localStorage.setItem('ruangku_api_token', result.token)
        user = result.user
      } else {
        // Prototype-only account session. Real authentication requires the Laravel API.
        user = { name: name.trim() || email.split('@')[0] || 'Pengguna RuangKu', email: email.trim().toLowerCase() }
      }
      saveSession(user)
      onAuth(user)
    } catch (err) {
      setError(err.message || 'Tidak dapat masuk. Periksa kembali data kamu.')
    } finally {
      setBusy(false)
    }
  }

  function demoLogin() {
    const user = { name: 'Angga', email: 'angga@ruangku.local' }
    saveSession(user)
    onAuth(user)
  }

  return <main className="auth-shell">
    <div className="auth-brand"><Brand /><span className="auth-badge">PERSONAL WORKSPACE</span></div>
    <div className="auth-content">
      <div className="auth-intro">
        <div className="eyebrow"><Sparkles size={14}/> SATU RUANG, BANYAK KEMUDAHAN</div>
        <h1>Atur semuanya,<br/><span>lebih sederhana.</span></h1>
        <p>Simpan file, selesaikan aktivitas, dan pantau keuanganmu dari satu tempat.</p>
        <div className="auth-benefits">
          <div><Folder size={17}/><span>File tersusun rapi</span></div>
          <div><ListChecks size={17}/><span>Aktivitas lebih terarah</span></div>
          <div><Wallet size={17}/><span>Keuangan lebih terpantau</span></div>
        </div>
      </div>
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-card-head">
          <div className="auth-icon"><ShieldCheck size={22}/></div>
          <div><h2>{mode === 'login' ? 'Selamat datang!' : 'Buat akun RuangKu'}</h2><p>{mode === 'login' ? 'Masuk untuk melanjutkan ke ruang pribadimu.' : 'Daftar untuk mulai menggunakan RuangKu.'}</p></div>
        </div>
        <div className="auth-switch">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError('') }}>Masuk</button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError('') }}>Daftar</button>
        </div>
        {mode === 'register' && <label className="field"><span>Nama lengkap</span><input required value={name} onChange={e => setName(e.target.value)} placeholder="Nama kamu" autoComplete="name"/></label>}
        <label className="field"><span>Email</span><input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="nama@email.com" autoComplete="email"/></label>
        <label className="field"><span>Password</span><input required minLength={mode === 'register' ? 8 : 1} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Minimal 6 karakter" autoComplete={mode === 'login' ? 'current-password' : 'new-password'}/></label>
        {error && <div className="form-error">{error}</div>}
        <button className="button button-primary button-full" disabled={busy}>{busy ? 'Memproses...' : mode === 'login' ? 'Masuk ke RuangKu' : 'Buat akun'} <ArrowRight size={17}/></button>
        {!hasApiConfig() && <>
          <div className="auth-divider"><span>atau coba prototipe</span></div>
          <button className="button button-secondary button-full" type="button" onClick={demoLogin}>Masuk sebagai demo <ArrowRight size={16}/></button>
          <p className="demo-note">Mode pratinjau: akun hanya disimpan di browser ini. Hubungkan Laravel API untuk akun multi-user sungguhan.</p>
        </>}
        <div className="secure-note"><ShieldCheck size={14}/> RuangKu menjaga ruang pribadimu tetap teratur.</div>
      </form>
    </div>
    <div className="auth-footer">© 2026 RuangKu · Semua kebutuhanmu, dalam satu ruang.</div>
  </main>
}

function AppShell({ user, onLogout, page, setPage, children }) {
  const [profileOpen, setProfileOpen] = useState(false)
  const firstName = user?.name?.split(' ')[0] || 'Pengguna'
  return <div className="app-shell">
    <header className="topbar">
      <div className="topbar-main">
        <Brand />
        <div className="topbar-tagline">Ruang pribadi untuk semua kebutuhanmu</div>
        <div className="topbar-actions">
          <button className="icon-button notification-button" aria-label="Notifikasi"><Bell size={18}/><i/></button>
          <div className="profile-wrap">
            <button className="profile-button" onClick={() => setProfileOpen(!profileOpen)}>
              <span className="avatar">{firstName.charAt(0).toUpperCase()}</span>
              <span className="profile-name">{firstName}</span><ChevronDown size={15}/>
            </button>
            {profileOpen && <div className="profile-menu">
              <div className="profile-menu-user"><strong>{user?.name}</strong><span>{user?.email}</span></div>
              <button onClick={onLogout}><LogOut size={16}/> Keluar</button>
            </div>}
          </div>
        </div>
      </div>
      <nav className="topnav" aria-label="Navigasi utama">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon
          return <button key={item.id} className={`nav-link ${page === item.id ? 'active' : ''}`} onClick={() => { setPage(item.id); setProfileOpen(false) }}>
            <Icon size={17}/><span>{item.label}</span>
          </button>
        })}
      </nav>
    </header>
    <main className="page-container">{children}</main>
    <footer className="app-footer"><Brand compact/><span>RuangKu · Ruang kecil untuk mengatur hal besar.</span><button onClick={onLogout}>Keluar akun</button></footer>
  </div>
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading">
    <div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>
    {action}
  </div>
}

function StatCard({ label, value, icon: Icon, tone, caption }) {
  return <div className="stat-card">
    <div className={`stat-icon ${tone}`}><Icon size={19}/></div>
    <div className="stat-copy"><span>{label}</span><strong>{value}</strong>{caption && <small>{caption}</small>}</div>
  </div>
}

function TransactionModal({ onClose, onSave, initial }) {
  const [type, setType] = useState(initial?.type || 'out')
  const [date, setDate] = useState(initial?.date || todayISO())
  const [amount, setAmount] = useState(initial?.amount ? String(initial.amount) : '')
  const [note, setNote] = useState(initial?.note || '')
  const [category, setCategory] = useState(initial?.category || (initial?.type === 'in' ? 'Gaji' : 'Makan'))
  const [error, setError] = useState('')
  const categories = type === 'in'
    ? ['Gaji', 'Bonus', 'Usaha', 'Hadiah', 'Lainnya']
    : ['Makan', 'Transportasi', 'Belanja', 'Tagihan', 'Pendidikan', 'Kesehatan', 'Lainnya']
  const quickAmounts = [5000, 10000, 20000, 50000, 100000, 200000]

  function submit(e) {
    e.preventDefault()
    const numeric = Number(amount)
    if (!Number.isFinite(numeric) || numeric <= 0) return setError('Masukkan nominal lebih dari Rp0.')
    if (!note.trim()) return setError('Isi keterangan transaksi terlebih dahulu.')
    onSave({ type, date, amount: numeric, note: note.trim(), category })
  }

  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
    <form className="transaction-modal" onSubmit={submit}>
      <div className="modal-head"><div><div className="eyebrow">CATAT KEUANGAN</div><h2>{initial ? 'Ubah transaksi' : 'Tambah transaksi'}</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Tutup"><X size={20}/></button></div>
      <div className="type-switch">
        <button type="button" className={type === 'in' ? 'selected income' : ''} onClick={() => { setType('in'); setCategory('Gaji') }}><TrendingUp size={16}/> Uang masuk</button>
        <button type="button" className={type === 'out' ? 'selected expense' : ''} onClick={() => { setType('out'); setCategory('Makan') }}><TrendingDown size={16}/> Uang keluar</button>
      </div>
      <label className="field"><span>Nominal (Rp)</span><div className="input-prefix"><span>Rp</span><input autoFocus inputMode="numeric" type="number" min="1" step="1" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0"/></div></label>
      <div className="quick-amounts"><span className="mini-label">Nominal cepat · tap salah satu</span><div>{quickAmounts.map(n => <button type="button" key={n} className={Number(amount) === n ? 'chosen' : ''} onClick={() => setAmount(String(n))}>{n >= 1000 ? `${n / 1000}rb` : n}</button>)}</div></div>
      <label className="field"><span>Keterangan</span><input value={note} onChange={e => setNote(e.target.value)} placeholder={type === 'in' ? 'Contoh: Gaji bulanan' : 'Contoh: Makan siang'}/></label>
      <div className="field"><span>Kategori · tap pilihan</span><div className="category-pills">{categories.map(item => <button type="button" key={item} className={category === item ? 'chosen' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div></div>
      <label className="field"><span>Tanggal</span><input type="date" value={date} onChange={e => setDate(e.target.value)} required/></label>
      {error && <div className="form-error">{error}</div>}
      <div className="modal-actions"><button type="button" className="button button-secondary" onClick={onClose}>Batal</button><button className="button button-primary" type="submit">Simpan transaksi <Check size={16}/></button></div>
    </form>
  </div>
}

function Dashboard({ user, transactions, tasks, onPage, onAddTransaction, onToggleTask }) {
  const currentMonth = todayISO().slice(0, 7)
  const monthTransactions = transactions.filter(t => t.date.startsWith(currentMonth))
  const income = monthTransactions.filter(t => t.type === 'in').reduce((s, t) => s + t.amount, 0)
  const expense = monthTransactions.filter(t => t.type === 'out').reduce((s, t) => s + t.amount, 0)
  const balance = income - expense
  const recent = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)
  const doneCount = tasks.filter(t => t.done).length
  return <>
    <PageHeading eyebrow="BERANDA" title={`Hai, ${user?.name?.split(' ')[0] || 'Angga'}! 👋`} description="Selamat datang di ruang pribadimu. Yuk, cek aktivitas hari ini." action={<div className="today-chip"><CalendarDays size={15}/>{new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</div>}/>
    <section className="welcome-banner">
      <div><span className="banner-kicker">RUANGKU PERSONAL</span><h2>Pelan-pelan, yang penting<br className="desktop-break"/> semua jadi lebih teratur.</h2><p>Mulai dari satu hal kecil hari ini.</p></div>
      <div className="banner-art"><div className="art-circle"><Grid2X2 size={40}/></div><span className="art-spark spark-one">✦</span><span className="art-spark spark-two">✧</span></div>
    </section>
    <div className="section-title-row"><div><h2>Ringkasan keuangan</h2><p>{monthLabel()} · berdasarkan transaksi yang dicatat</p></div><button className="text-button" onClick={() => onPage('finance')}>Lihat detail <ArrowRight size={15}/></button></div>
    <section className="stats-grid">
      <StatCard label="Saldo bulan ini" value={money(balance)} icon={Wallet} tone="blue" caption="Masuk dikurangi keluar"/>
      <StatCard label="Uang masuk" value={money(income)} icon={TrendingUp} tone="green" caption="Total pemasukan"/>
      <StatCard label="Uang keluar" value={money(expense)} icon={TrendingDown} tone="orange" caption="Total pengeluaran"/>
    </section>
    <section className="dashboard-grid">
      <div className="surface-card recent-card">
        <div className="card-heading"><div><h2>Transaksi terbaru</h2><p>Catatan keuangan terakhir</p></div><button className="icon-button subtle" onClick={() => onPage('finance')}><ArrowRight size={18}/></button></div>
        {recent.length ? <div className="transaction-list compact-list">{recent.map(t => <TransactionRow key={t.id} transaction={t}/>)}</div> : <EmptyState icon={Wallet} title="Belum ada transaksi" text="Catat pemasukan atau pengeluaran pertamamu."/>}
        <button className="button button-secondary button-full lower-action" onClick={() => onAddTransaction() }><Plus size={16}/> Tambah transaksi</button>
      </div>
      <div className="surface-card tasks-card">
        <div className="card-heading"><div><h2>To-Do hari ini</h2><p>{doneCount} dari {tasks.length} aktivitas selesai</p></div><button className="icon-button subtle" onClick={() => onPage('tasks')}><ArrowRight size={18}/></button></div>
        <div className="task-progress"><div style={{ width: `${tasks.length ? (doneCount / tasks.length) * 100 : 0}%` }}/></div>
        <div className="task-list">{tasks.slice(0, 4).map(task => <label key={task.id} className={`task-row ${task.done ? 'completed' : ''}`}><input type="checkbox" checked={task.done} onChange={() => onToggleTask(task.id)}/><span className="custom-check"><Check size={12}/></span><span>{task.title}</span></label>)}</div>
        <button className="text-button all-tasks" onClick={() => onPage('tasks')}>Buka daftar tugas <ArrowRight size={15}/></button>
      </div>
    </section>
    <div className="quick-actions"><button onClick={() => onPage('files')}><span className="quick-icon purple"><Folder size={18}/></span><span><strong>Simpan file</strong><small>Kelola dokumenmu</small></span><ArrowRight size={16}/></button><button onClick={() => onPage('tasks')}><span className="quick-icon mint"><ListChecks size={18}/></span><span><strong>Atur aktivitas</strong><small>Buat checklist harian</small></span><ArrowRight size={16}/></button></div>
  </>
}

function TransactionRow({ transaction, onEdit, onDelete }) {
  const isIncome = transaction.type === 'in'
  return <div className="transaction-row">
    <div className={`transaction-symbol ${isIncome ? 'income' : 'expense'}`}>{isIncome ? <ArrowDownLeft size={17}/> : <ArrowUpRightFallback/>}</div>
    <div className="transaction-info"><strong>{transaction.note}</strong><span>{dateLabel(transaction.date)} · {transaction.category}</span></div>
    <div className={`transaction-value ${isIncome ? 'positive' : 'negative'}`}>{isIncome ? '+' : '−'}{money(transaction.amount)}</div>
    {(onEdit || onDelete) && <div className="transaction-actions">{onEdit && <button title="Edit" onClick={() => onEdit(transaction)}><Pencil size={14}/></button>}{onDelete && <button title="Hapus" onClick={() => onDelete(transaction.id)}><Trash2 size={14}/></button>}</div>}
  </div>
}

function ArrowUpRightFallback() { return <ArrowDownRight size={17}/> }

function EmptyState({ icon: Icon, title, text }) {
  return <div className="empty-state"><div><Icon size={23}/></div><strong>{title}</strong><span>{text}</span></div>
}

function FinancePage({ transactions, onAdd, onEdit, onDelete }) {
  const [filter, setFilter] = useState(todayISO().slice(0, 7))
  const filtered = useMemo(() => transactions.filter(t => t.date.startsWith(filter)).sort((a, b) => b.date.localeCompare(a.date)), [transactions, filter])
  const income = filtered.filter(t => t.type === 'in').reduce((s, t) => s + t.amount, 0)
  const expense = filtered.filter(t => t.type === 'out').reduce((s, t) => s + t.amount, 0)
  const sortedAsc = [...filtered].sort((a, b) => a.date.localeCompare(b.date))
  let running = 0
  const withBalance = sortedAsc.map(t => { running += t.type === 'in' ? t.amount : -t.amount; return { ...t, running } }).reverse()
  return <>
    <PageHeading eyebrow="KEUANGAN PRIBADI" title="Catatan keuangan" description="Catat uang masuk dan keluar tanpa tabel yang rumit." action={<button className="button button-primary" onClick={() => onAdd()}><Plus size={17}/> Tambah</button>}/>
    <div className="finance-summary">
      <div className="balance-panel"><span>Ringkasan saldo periode ini</span><strong>{money(income - expense)}</strong><small>{monthLabel(new Date(`${filter}-01T00:00:00`))}</small></div>
      <div className="summary-mini"><div><span><TrendingUp size={15}/> Masuk</span><strong className="positive">{money(income)}</strong></div><div><span><TrendingDown size={15}/> Keluar</span><strong className="negative">{money(expense)}</strong></div></div>
    </div>
    <div className="finance-toolbar"><div><h2>Riwayat transaksi</h2><p>{filtered.length} transaksi tercatat</p></div><label className="month-filter"><CalendarDays size={15}/><input aria-label="Pilih bulan" type="month" value={filter} onChange={e => setFilter(e.target.value)}/></label></div>
    {withBalance.length ? <>
      <div className="ledger-head"><span>Tanggal & keterangan</span><span>Masuk / Keluar</span><span>Saldo berjalan</span><span>Aksi</span></div>
      <div className="ledger-list">{withBalance.map(t => <div className="ledger-item" key={t.id}>
        <div className="ledger-date"><strong>{dateLabel(t.date)}</strong><span>{t.note} · {t.category}</span></div>
        <div className={`ledger-amount ${t.type === 'in' ? 'positive' : 'negative'}`}>{t.type === 'in' ? '+' : '−'}{money(t.amount)}</div>
        <div className="ledger-balance">{money(t.running)}</div>
        <div className="ledger-actions"><button onClick={() => onEdit(t)} aria-label="Edit transaksi"><Pencil size={15}/></button><button onClick={() => onDelete(t.id)} aria-label="Hapus transaksi"><Trash2 size={15}/></button></div>
      </div>)}</div>
    </> : <div className="surface-card"><EmptyState icon={CircleDollarSign} title="Belum ada transaksi di bulan ini" text="Tekan tombol Tambah untuk mencatat transaksi pertamamu."/><button className="button button-primary" onClick={() => onAdd()}><Plus size={16}/> Catat transaksi</button></div>}
    <div className="tip-box"><CircleHelp size={17}/><span><strong>Tips:</strong> pilih nominal cepat atau ketik sendiri. Saldo berjalan akan dihitung otomatis dari transaksi yang kamu catat.</span></div>
  </>
}

function TasksPage({ tasks, onToggle, onAdd, onDelete }) {
  const [text, setText] = useState('')
  const [date, setDate] = useState(todayISO())
  const todayTasks = tasks.filter(t => t.date === date)
  const done = todayTasks.filter(t => t.done).length
  function submit(e) {
    e.preventDefault()
    if (!text.trim()) return
    onAdd(text.trim(), date)
    setText('')
  }
  return <>
    <PageHeading eyebrow="PRODUKTIVITAS" title="To-Do List" description="Tulis kegiatanmu, lalu centang saat sudah selesai."/>
    <div className="surface-card task-manager-card">
      <div className="task-date-row"><div><h2>Daftar kegiatan</h2><p>{done} dari {todayTasks.length} kegiatan selesai</p></div><label className="month-filter"><CalendarDays size={15}/><input type="date" value={date} onChange={e => setDate(e.target.value)}/></label></div>
      <div className="task-progress"><div style={{ width: `${todayTasks.length ? done / todayTasks.length * 100 : 0}%` }}/></div>
      <form className="add-task-form" onSubmit={submit}><input value={text} onChange={e => setText(e.target.value)} placeholder="Contoh: Belajar, cuci baju, olahraga..."/><button className="button button-primary" disabled={!text.trim()}><Plus size={17}/> Tambah</button></form>
      {todayTasks.length ? <div className="managed-task-list">{todayTasks.map(task => <div className={`managed-task ${task.done ? 'completed' : ''}`} key={task.id}><label><input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)}/><span className="custom-check"><Check size={12}/></span><span>{task.title}</span></label><button aria-label="Hapus tugas" onClick={() => onDelete(task.id)}><Trash2 size={15}/></button></div>)}</div> : <EmptyState icon={CheckCircle2} title="Belum ada kegiatan" text="Tambahkan kegiatan pertama untuk tanggal ini."/>}
    </div>
  </>
}

function FilesPage() {
  const [selected, setSelected] = useState(null)
  return <>
    <PageHeading eyebrow="PENYIMPANAN PRIBADI" title="File saya" description="Tempat untuk menyimpan tugas, dokumen, dan file penting." action={<button className="button button-primary" onClick={() => document.getElementById('file-picker')?.click()}><Upload size={16}/> Upload file</button>}/>
    <input id="file-picker" type="file" hidden onChange={e => setSelected(e.target.files?.[0]?.name || null)}/>
    {selected && <div className="success-banner"><CheckCircle2 size={17}/> File “{selected}” dipilih. Upload permanen akan diaktifkan setelah backend penyimpanan dibuat.</div>}
    <div className="storage-card"><div className="storage-icon"><Cloud size={22}/></div><div><strong>Ruang penyimpanan RuangKu</strong><span>Area penyimpanan pribadi akan terhubung ke server pada tahap File Management.</span></div><span className="coming-soon">Tahap 2</span></div>
    <div className="folder-grid">{[{name:'Tugas',desc:'Dokumen dan tugas',icon:Folder},{name:'Dokumen Pribadi',desc:'File penting milikmu',icon:FileText},{name:'Materi Belajar',desc:'Catatan dan referensi',icon:Folder}].map(item => <div className="folder-card" key={item.name}><div className="folder-icon"><item.icon size={21}/></div><strong>{item.name}</strong><span>{item.desc}</span><MoreHorizontal size={18}/></div>)}</div>
    <div className="tip-box"><CircleHelp size={17}/><span>Untuk sekarang halaman ini adalah kerangka UI. Upload, folder, download, dan penyimpanan multi-user akan dikerjakan di tahap File Management.</span></div>
  </>
}

function ComingSoonPage() {
  return <div className="surface-card coming-card"><div className="coming-illustration"><CalendarDays size={35}/></div><div className="eyebrow">SEGERA HADIR</div><h2>Kalender RuangKu</h2><p>Satukan jadwal, deadline, dan rencana pentingmu di satu tampilan.</p><span className="coming-soon">Pengembangan berikutnya</span></div>
}

export default function App() {
  const [user, setUser] = useState(() => getSession())
  const [page, setPage] = useState('home')
  const [transactions, setTransactions] = useState([])
  const [tasks, setTasks] = useState([])
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (user?.email) {
      setTransactions(getFinance(user.email))
      setTasks(getTasks(user.email))
    }
  }, [user?.email])

  useEffect(() => {
    if (user?.email) saveFinance(user.email, transactions)
  }, [transactions, user?.email])

  useEffect(() => {
    if (user?.email) saveTasks(user.email, tasks)
  }, [tasks, user?.email])

  function notify(message) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }

  function handleAuth(nextUser) {
    setUser(nextUser)
    setPage('home')
  }

  async function handleLogout() {
    try {
      if (hasApiConfig() && localStorage.getItem('ruangku_api_token')) await logoutAccount()
    } catch {
      // Clear the local client session even if the API is unreachable.
    }
    localStorage.removeItem('ruangku_api_token')
    clearSession()
    setUser(null)
  }

  function saveTransaction(payload) {
    if (modal?.transaction) {
      setTransactions(old => old.map(t => t.id === modal.transaction.id ? { ...t, ...payload } : t))
      notify('Transaksi berhasil diperbarui.')
    } else {
      setTransactions(old => [...old, { ...payload, id: globalThis.crypto?.randomUUID?.() || String(Date.now()) }])
      notify('Transaksi berhasil disimpan.')
    }
    setModal(null)
  }

  function deleteTransaction(id) {
    if (window.confirm('Hapus transaksi ini?')) {
      setTransactions(old => old.filter(t => t.id !== id))
      notify('Transaksi dihapus.')
    }
  }

  function addTask(title, date) {
    setTasks(old => [...old, { id: globalThis.crypto?.randomUUID?.() || String(Date.now()), title, date, done: false }])
    notify('Kegiatan ditambahkan.')
  }

  function toggleTask(id) {
    setTasks(old => old.map(t => t.id === id ? { ...t, done: !t.done } : t))
  }

  function deleteTask(id) {
    setTasks(old => old.filter(t => t.id !== id))
    notify('Kegiatan dihapus.')
  }

  if (!user) return <AuthScreen onAuth={handleAuth}/> 

  let content
  if (page === 'home') content = <Dashboard user={user} transactions={transactions} tasks={tasks} onPage={setPage} onAddTransaction={() => setModal({})} onToggleTask={toggleTask}/>
  else if (page === 'finance') content = <FinancePage transactions={transactions} onAdd={() => setModal({})} onEdit={transaction => setModal({ transaction })} onDelete={deleteTransaction}/>
  else if (page === 'tasks') content = <TasksPage tasks={tasks} onToggle={toggleTask} onAdd={addTask} onDelete={deleteTask}/>
  else if (page === 'files') content = <FilesPage/>
  else content = <ComingSoonPage/>

  return <>
    <AppShell user={user} onLogout={handleLogout} page={page} setPage={setPage}>{content}</AppShell>
    {modal && <TransactionModal key={modal.transaction?.id || 'new'} initial={modal.transaction} onClose={() => setModal(null)} onSave={saveTransaction}/>}
    {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </>
}
