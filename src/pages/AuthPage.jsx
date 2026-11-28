import { useState } from 'react'
import { ArrowRight, Bell, Folder, ListChecks, MessageCircle, ShieldCheck, Sparkles, Wallet } from 'lucide-react'
import Brand from '../components/Brand'
import { signIn, signUp } from '../lib/data/auth'
import { WHATSAPP_DISPLAY, waReportUrl } from '../lib/contact'

export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function submit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setBusy(true)
    try {
      if (mode === 'register') {
        const result = await signUp({ name, email, password })
        if (result?.needsEmailConfirmation) {
          setNotice(`Akun dibuat. Buka email ${result.email} untuk mengonfirmasi, lalu masuk di sini.`)
          setMode('login')
          setPassword('')
          return
        }
        onAuthenticated(result)
      } else {
        onAuthenticated(await signIn({ email, password }))
      }
    } catch (err) {
      setError(err.message || 'Tidak dapat masuk. Periksa kembali data kamu.')
    } finally {
      setBusy(false)
    }
  }

  function switchMode(next) {
    setMode(next)
    setError('')
    setNotice('')
  }

  return <main className="auth-shell">
    <div className="auth-brand"><Brand/><span className="auth-badge">PERSONAL WORKSPACE</span></div>
    <div className="auth-content">
      <div className="auth-intro">
        <div className="auth-pill"><Sparkles size={14}/> SATU RUANG, BANYAK KEMUDAHAN</div>
        <h1>Atur semuanya,<br/><span>lebih sederhana.</span></h1>
        <p>Simpan file, selesaikan aktivitas, dan pantau keuanganmu dari satu tempat.</p>
        <div className="auth-benefits">
          <div>
            <span className="auth-benefit-icon"><Folder size={17}/></span>
            <div><strong>File tersusun rapi</strong><small>Semua dokumen tersimpan dalam satu tempat.</small></div>
          </div>
          <div>
            <span className="auth-benefit-icon"><ListChecks size={17}/></span>
            <div><strong>Aktivitas lebih terarah</strong><small>Kelola tugas harian tanpa ribet.</small></div>
          </div>
          <div>
            <span className="auth-benefit-icon"><Wallet size={17}/></span>
            <div><strong>Keuangan lebih terpantau</strong><small>Catat uang masuk & keluar otomatis.</small></div>
          </div>
        </div>
        <div className="auth-trust"><ShieldCheck size={15}/> Ruang pribadi, data tiap akun terpisah dan aman.</div>
      </div>

      <form className="auth-card" onSubmit={submit}>
        <div className="auth-card-head">
          <div className="auth-icon"><ShieldCheck size={22}/></div>
          <div>
            <h2>{mode === 'login' ? 'Selamat datang!' : 'Buat akun RuangKu'}</h2>
            <p>{mode === 'login' ? 'Masuk untuk melanjutkan ke ruang pribadimu.' : 'Daftar untuk mulai menggunakan RuangKu.'}</p>
          </div>
        </div>

        <div className="auth-switch">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>Masuk</button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>Daftar</button>
        </div>

        {mode === 'register' && <label className="field">
          <span>Nama lengkap</span>
          <input required value={name} onChange={e => setName(e.target.value)} placeholder="Nama kamu" autoComplete="name"/>
        </label>}

        <label className="field">
          <span>Email</span>
          <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="nama@email.com" autoComplete="email"/>
        </label>

        <label className="field">
          <span>Password</span>
          <input required minLength={6} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Minimal 6 karakter" autoComplete={mode === 'login' ? 'current-password' : 'new-password'}/>
        </label>

        {error && <div className="form-error">{error}</div>}
        {notice && <div className="success-banner">{notice}</div>}

        <button className="button button-primary button-full" disabled={busy}>
          {busy ? 'Memproses...' : mode === 'login' ? 'Masuk ke RuangKu' : 'Buat akun'} <ArrowRight size={17}/>
        </button>

        <div className="secure-note"><ShieldCheck size={14}/> Setiap akun punya ruang dan data sendiri.</div>
      </form>
    </div>

    <section className="landing-guide">
      <div className="guide-head">
        <div className="auth-pill"><Sparkles size={14}/> CARA PENGGUNAAN</div>
        <h2>Kenali fungsi & kegunaan RuangKu</h2>
        <p>Empat langkah singkat untuk mulai memakai seluruh fiturnya.</p>
      </div>
      <ol className="guide-steps">
        <li><span className="guide-num">1</span><div><strong>Masuk atau daftar akun</strong><small>Buat akun gratis, data tiap akun tersimpan terpisah dan aman.</small></div></li>
        <li><span className="guide-num">2</span><div><strong>Unggah & rapikan file</strong><small>Buat folder, unggah file (bisa drag &amp; drop), lalu pratinjau langsung.</small></div></li>
        <li><span className="guide-num">3</span><div><strong>Catat aktivitas harian</strong><small>Tandai tugas yang selesai dan pantau progresnya.</small></div></li>
        <li><span className="guide-num">4</span><div><strong>Atur keuanganmu</strong><small>Catat uang masuk &amp; keluar dan lihat ringkasan bulanan.</small></div></li>
      </ol>
      <div className="guide-features">
        <div className="guide-card">
          <span className="guide-icon"><Folder size={18}/></span>
          <strong>File Saya</strong>
          <p>Simpan dokumen, gambar, dan arsip. Pratinjau PDF, gambar, video, audio, dan teks langsung di dalam aplikasi.</p>
        </div>
        <div className="guide-card">
          <span className="guide-icon"><ListChecks size={18}/></span>
          <strong>To-Do List</strong>
          <p>Kelola tugas harian, tandai yang selesai, dan lihat progresmu setiap hari.</p>
        </div>
        <div className="guide-card">
          <span className="guide-icon"><Wallet size={18}/></span>
          <strong>Keuangan</strong>
          <p>Catat pemasukan &amp; pengeluaran, lihat saldo, dan dapat peringatan saat boros.</p>
        </div>
        <div className="guide-card">
          <span className="guide-icon"><Bell size={18}/></span>
          <strong>Notifikasi</strong>
          <p>Dapat pemberitahuan otomatis tentang file, tugas, dan pengeluaranmu.</p>
        </div>
      </div>
    </section>

    <footer className="auth-footer">
      <span>© 2026 RuangKu · By dev: angga · Semua kebutuhanmu, dalam satu ruang.</span>
      <a
        className="footer-wa"
        href={waReportUrl('Halo Angga, saya mau lapor masalah pada web RuangKu: ')}
        target="_blank"
        rel="noreferrer"
      ><MessageCircle size={14}/> Lapor masalah · {WHATSAPP_DISPLAY}</a>
    </footer>
  </main>
}
