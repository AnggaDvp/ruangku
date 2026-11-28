import { useState } from 'react'
import { ArrowRight, Folder, ListChecks, MessageCircle, ShieldCheck, Sparkles, Wallet } from 'lucide-react'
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
        <p>Langkah singkat dan daftar fungsi untuk memakai seluruh fiturnya.</p>
      </div>
      <div className="guide-cols">
        <div className="guide-block">
          <h3>Langkah penggunaan</h3>
          <ul className="bullet-list">
            <li>Masuk atau daftar akun — data tiap akun tersimpan terpisah dan aman.</li>
            <li>Unggah &amp; rapikan file — buat folder, unggah dengan drag &amp; drop, lalu pratinjau langsung.</li>
            <li>Catat aktivitas harian — tandai tugas yang selesai dan pantau progresnya.</li>
            <li>Atur keuanganmu — catat uang masuk &amp; keluar dan lihat ringkasan bulanan.</li>
          </ul>
        </div>
        <div className="guide-block">
          <h3>Fungsi &amp; kegunaan fitur</h3>
          <ul className="bullet-list">
            <li><b>File Saya</b> — simpan dokumen, gambar, dan arsip; pratinjau PDF, gambar, video, audio, dan teks langsung di aplikasi.</li>
            <li><b>To-Do List</b> — kelola tugas harian, tandai yang selesai, dan lihat progresmu setiap hari.</li>
            <li><b>Keuangan</b> — catat pemasukan &amp; pengeluaran, lihat saldo, dan dapat peringatan saat boros.</li>
            <li><b>Notifikasi</b> — dapat pemberitahuan otomatis tentang file, tugas, dan pengeluaranmu.</li>
          </ul>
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
