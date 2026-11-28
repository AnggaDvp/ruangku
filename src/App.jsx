import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import TermsGate from './components/TermsGate'
import { ToastProvider } from './components/Toast'
import AuthPage from './pages/AuthPage'
import DashboardPage from './pages/DashboardPage'
import FilesPage from './pages/FilesPage'
import FinancePage from './pages/FinancePage'
import NotificationsPage from './pages/NotificationsPage'
import TasksPage from './pages/TasksPage'
import { getSessionProfile, onAuthChange, signOut } from './lib/data/auth'
import { isSupabaseConfigured } from './lib/supabase'

function MissingConfig() {
  return <main className="auth-shell">
    <div className="setup-card">
      <div className="eyebrow">KONFIGURASI</div>
      <h1>Supabase belum tersambung</h1>
      <p>
        Tambahkan <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> pada
        environment variable, lalu build ulang aplikasi.
      </p>
    </div>
  </main>
}

function WorkspaceApp() {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    getSessionProfile()
      .then(profile => { if (active) setUser(profile) })
      .catch(() => {})
      .finally(() => { if (active) setReady(true) })

    const unsubscribe = onAuthChange(profile => { if (active) setUser(profile) })
    return () => { active = false; unsubscribe() }
  }, [])

  async function handleLogout() {
    try {
      await signOut()
    } catch {
      // Sesi lokal tetap dibersihkan walau permintaan ke server gagal.
    }
    setUser(null)
  }

  if (!ready) return <div className="app-loading">Memuat ruang kamu…</div>
  if (!user) return <AuthPage onAuthenticated={setUser}/>

  return <AppShell user={user} onLogout={handleLogout}>
    <Routes>
      <Route path="/" element={<DashboardPage user={user}/>}/>
      <Route path="/files" element={<FilesPage/>}/>
      <Route path="/tasks" element={<TasksPage/>}/>
      <Route path="/finance" element={<FinancePage/>}/>
      <Route path="/notifications" element={<NotificationsPage/>}/>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
  </AppShell>
}

export default function App() {
  return <ToastProvider>
    <TermsGate>
      <BrowserRouter>
        {isSupabaseConfigured ? <WorkspaceApp/> : <MissingConfig/>}
      </BrowserRouter>
    </TermsGate>
  </ToastProvider>
}
