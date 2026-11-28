import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDownLeft, ArrowDownRight, CalendarDays, Check, CircleDollarSign, CircleHelp,
  Pencil, Plus, Trash2, TrendingDown, TrendingUp, TriangleAlert, X,
} from 'lucide-react'
import PageHeading from '../components/PageHeading'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/Toast'
import {
  createTransaction, deleteTransaction, listTransactionsByMonth,
  summarize, updateTransaction,
} from '../lib/data/finance'
import { currentMonthISO, dateLabel, money, monthLabelFromISO, todayISO } from '../lib/format'

const INCOME_CATEGORIES = ['Gaji', 'Bonus', 'Usaha', 'Hadiah', 'Lainnya']
const EXPENSE_CATEGORIES = ['Makan', 'Transportasi', 'Belanja', 'Tagihan', 'Pendidikan', 'Kesehatan', 'Lainnya']

// Peringatan boros: pengeluaran bulan berjalan melewati batas ini.
const EXPENSE_ALERT_THRESHOLD = 1000000
const QUICK_AMOUNTS = [5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000]

function quickLabel(value) {
  if (value >= 1000000) return `${value / 1000000}jt`
  if (value >= 1000) return `${value / 1000}rb`
  return String(value)
}

function TransactionModal({ initial, onClose, onSave }) {
  const initialCategories = (initial?.type || 'out') === 'in' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
  const isInitialCustom = Boolean(initial?.category) && !initialCategories.includes(initial.category)

  const [type, setType] = useState(initial?.type || 'out')
  const [date, setDate] = useState(initial?.date || todayISO())
  const [amount, setAmount] = useState(initial?.amount ? String(Number(initial.amount)) : '')
  const [note, setNote] = useState(initial?.note || '')
  const [category, setCategory] = useState(isInitialCustom ? 'Lainnya' : (initial?.category || (initial?.type === 'in' ? 'Gaji' : 'Makan')))
  const [customCategory, setCustomCategory] = useState(isInitialCustom ? initial.category : '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const categories = type === 'in' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
  const isCustomCategory = category === 'Lainnya'

  function pickType(nextType) {
    setType(nextType)
    setCategory(nextType === 'in' ? 'Gaji' : 'Makan')
    setCustomCategory('')
  }

  async function submit(event) {
    event.preventDefault()
    const numeric = Number(amount)
    if (!Number.isFinite(numeric) || numeric <= 0) return setError('Masukkan nominal lebih dari Rp0.')
    if (!note.trim()) return setError('Isi keterangan transaksi terlebih dahulu.')
    const finalCategory = isCustomCategory ? customCategory.trim() : category
    if (!finalCategory) return setError('Tulis nama kategori terlebih dahulu.')
    setBusy(true)
    try {
      await onSave({ type, date, amount: numeric, note, category: finalCategory })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
    <form className="transaction-modal" onSubmit={submit}>
      <div className="modal-head">
        <div>
          <div className="eyebrow">CATAT KEUANGAN</div>
          <h2>{initial ? 'Ubah transaksi' : 'Tambah transaksi'}</h2>
        </div>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Tutup"><X size={20}/></button>
      </div>

      <div className="type-switch">
        <button type="button" className={type === 'in' ? 'selected income' : ''} onClick={() => pickType('in')}>
          <TrendingUp size={16}/> Uang masuk
        </button>
        <button type="button" className={type === 'out' ? 'selected expense' : ''} onClick={() => pickType('out')}>
          <TrendingDown size={16}/> Uang keluar
        </button>
      </div>

      <label className="field">
        <span>Nominal (Rp)</span>
        <div className="input-prefix">
          <span>Rp</span>
          <input autoFocus inputMode="numeric" type="number" min="1" step="1" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0"/>
        </div>
      </label>

      <div className="quick-amounts">
        <span className="mini-label">Nominal cepat · tap salah satu</span>
        <div>{QUICK_AMOUNTS.map(value => <button
          type="button"
          key={value}
          className={Number(amount) === value ? 'chosen' : ''}
          onClick={() => setAmount(String(value))}
        >{quickLabel(value)}</button>)}</div>
      </div>

      <label className="field">
        <span>Keterangan</span>
        <input value={note} onChange={e => setNote(e.target.value)} placeholder={type === 'in' ? 'Contoh: Gaji bulanan' : 'Contoh: Makan siang'}/>
      </label>

      <div className="field">
        <span>Kategori · tap pilihan atau ketik sendiri</span>
        <div className="category-pills">{categories.map(item => <button
          type="button" key={item} className={category === item ? 'chosen' : ''} onClick={() => setCategory(item)}
        >{item}</button>)}</div>
        {isCustomCategory && <input
          className="category-input"
          value={customCategory}
          onChange={e => setCustomCategory(e.target.value)}
          placeholder="Tulis kategori, contoh: Langganan"
          maxLength={40}
        />}
      </div>

      <label className="field">
        <span>Tanggal</span>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} required/>
      </label>

      {error && <div className="form-error">{error}</div>}

      <div className="modal-actions">
        <button type="button" className="button button-secondary" onClick={onClose}>Batal</button>
        <button className="button button-primary" type="submit" disabled={busy}>
          {busy ? 'Menyimpan…' : 'Simpan transaksi'} <Check size={16}/>
        </button>
      </div>
    </form>
  </div>
}

function TransactionRow({ transaction }) {
  const isIncome = transaction.type === 'in'
  return <div className="transaction-row">
    <div className={`transaction-symbol ${isIncome ? 'income' : 'expense'}`}>
      {isIncome ? <ArrowDownLeft size={17}/> : <ArrowDownRight size={17}/>}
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

export default function FinancePage() {
  const notify = useToast()
  const [month, setMonth] = useState(currentMonthISO())
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [overspend, setOverspend] = useState(false)
  const warnedMonths = useRef(new Set())

  const load = useCallback(async (targetMonth) => {
    setLoading(true)
    try {
      setTransactions(await listTransactionsByMonth(targetMonth))
    } catch (err) {
      notify(err.message)
    } finally {
      setLoading(false)
    }
  }, [notify])

  useEffect(() => { load(month) }, [month, load])

  const totals = useMemo(() => summarize(transactions), [transactions])

  // Tampilkan peringatan sekali per bulan saat pengeluaran melewati batas.
  useEffect(() => {
    if (month !== currentMonthISO()) return
    if (totals.expense > EXPENSE_ALERT_THRESHOLD && !warnedMonths.current.has(month)) {
      warnedMonths.current.add(month)
      setOverspend(true)
    }
  }, [totals.expense, month])

  const withRunningBalance = useMemo(() => {
    let running = 0
    return [...transactions]
      .sort((a, b) => a.date.localeCompare(b.date) || String(a.created_at).localeCompare(String(b.created_at)))
      .map(item => {
        running += item.type === 'in' ? Number(item.amount) : -Number(item.amount)
        return { ...item, running }
      })
      .reverse()
  }, [transactions])

  async function save(payload) {
    if (modal?.transaction) {
      const updated = await updateTransaction(modal.transaction.id, payload)
      setTransactions(rows => rows.map(row => row.id === updated.id ? updated : row))
      notify('Transaksi berhasil diperbarui.')
    } else {
      const created = await createTransaction(payload)
      if (created.date.startsWith(month)) setTransactions(rows => [created, ...rows])
      notify('Transaksi berhasil disimpan.')
    }
    setModal(null)
  }

  async function remove(id) {
    if (!window.confirm('Hapus transaksi ini?')) return
    try {
      await deleteTransaction(id)
      setTransactions(rows => rows.filter(row => row.id !== id))
      notify('Transaksi dihapus.')
    } catch (err) {
      notify(err.message)
    }
  }

  return <>
    <PageHeading
      eyebrow="KEUANGAN PRIBADI"
      title="Catatan keuangan"
      description="Catat uang masuk dan keluar tanpa tabel yang rumit."
      action={<button className="button button-primary" onClick={() => setModal({})}><Plus size={17}/> Tambah</button>}
    />

    <div className="finance-summary">
      <div className="balance-panel">
        <span>Ringkasan saldo periode ini</span>
        <strong>{money(totals.balance)}</strong>
        <small>{monthLabelFromISO(month)}</small>
      </div>
      <div className="summary-mini">
        <div><span><TrendingUp size={15}/> Masuk</span><strong className="positive">{money(totals.income)}</strong></div>
        <div><span><TrendingDown size={15}/> Keluar</span><strong className="negative">{money(totals.expense)}</strong></div>
      </div>
    </div>

    <div className="finance-toolbar">
      <div>
        <h2>Riwayat transaksi</h2>
        <p>{transactions.length} transaksi tercatat</p>
      </div>
      <label className="month-filter">
        <CalendarDays size={15}/>
        <input aria-label="Pilih bulan" type="month" value={month} onChange={e => setMonth(e.target.value)}/>
      </label>
    </div>

    {loading
      ? <div className="list-loading">Memuat transaksi…</div>
      : withRunningBalance.length
        ? <>
            <div className="ledger-head">
              <span>Tanggal & keterangan</span><span>Masuk / Keluar</span><span>Saldo berjalan</span><span>Aksi</span>
            </div>
            <div className="ledger-list">
              {withRunningBalance.map(item => <div className="ledger-item" key={item.id}>
                <div className="ledger-date">
                  <strong>{dateLabel(item.date)}</strong>
                  <span>{item.note} · {item.category}</span>
                </div>
                <div className={`ledger-amount ${item.type === 'in' ? 'positive' : 'negative'}`}>
                  {item.type === 'in' ? '+' : '−'}{money(item.amount)}
                </div>
                <div className="ledger-balance">{money(item.running)}</div>
                <div className="ledger-actions">
                  <button onClick={() => setModal({ transaction: item })} aria-label="Edit transaksi"><Pencil size={15}/></button>
                  <button onClick={() => remove(item.id)} aria-label="Hapus transaksi"><Trash2 size={15}/></button>
                </div>
              </div>)}
            </div>
          </>
        : <div className="surface-card">
            <EmptyState icon={CircleDollarSign} title="Belum ada transaksi di bulan ini" text="Tekan tombol Tambah untuk mencatat transaksi pertamamu."/>
            <button className="button button-primary" onClick={() => setModal({})}><Plus size={16}/> Catat transaksi</button>
          </div>}

    <div className="tip-box">
      <CircleHelp size={17}/>
      <span><strong>Tips:</strong> pilih nominal cepat atau ketik sendiri. Saldo berjalan dihitung otomatis dari transaksi yang kamu catat.</span>
    </div>

    {modal && <TransactionModal
      initial={modal.transaction}
      onClose={() => setModal(null)}
      onSave={save}
    />}

    {overspend && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setOverspend(false) }}>
      <div className="warning-modal">
        <div className="warning-icon"><TriangleAlert size={24}/></div>
        <div className="eyebrow">PERINGATAN PENGELUARAN</div>
        <h2>Bulan ini kamu terlalu boros untuk pengeluaran</h2>
        <p>Total uang keluar bulan <strong>{monthLabelFromISO(month)}</strong> sudah mencapai <strong className="negative">{money(totals.expense)}</strong>, melewati batas wajar {money(EXPENSE_ALERT_THRESHOLD)}. Coba tekan pengeluaran yang kurang penting.</p>
        <button className="button button-primary button-full" onClick={() => setOverspend(false)}>Mengerti</button>
      </div>
    </div>}
  </>
}
