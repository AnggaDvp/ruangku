import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Bell, ChevronDown, Folder, House, ListChecks, Loader2, LogOut, MessageCircle, Wallet } from 'lucide-react'
import Brand from './Brand'
import NotificationItem from './NotificationItem'
import { loadNotifications } from '../lib/data/notifications'
import { waReportUrl } from '../lib/contact'

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', icon: House, end: true },
  { to: '/files', label: 'File Saya', icon: Folder },
  { to: '/tasks', label: 'To-Do List', icon: ListChecks },
  { to: '/finance', label: 'Keuangan', icon: Wallet },
  { to: '/notifications', label: 'Notifikasi', icon: Bell },
]

const THEMES = [
  { key: 'blue', label: 'Biru' },
  { key: 'red', label: 'Merah' },
  { key: 'green', label: 'Hijau' },
  { key: 'pink', label: 'Pink' },
  { key: 'black', label: 'Hitam' },
  { key: 'yellow', label: 'Kuning' },
]

const THEME_STORAGE_KEY = 'ruangku-theme'

export default function AppShell({ user, onLogout, children }) {
  const location = useLocation()
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [notifications, setNotifications] = useState({ items: [], actionable: 0 })
  const [notificationLoading, setNotificationLoading] = useState(true)
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_STORAGE_KEY) || 'blue')
  const firstName = user?.name?.split(' ')[0] || 'Pengguna'

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [theme])

  const refreshNotifications = useCallback(async () => {
    try {
      setNotifications(await loadNotifications({ fileLimit: 4, transactionLimit: 3 }))
    } catch {
      // Lencana notifikasi bersifat informatif; kegagalan muat tidak perlu mengganggu halaman.
    } finally {
      setNotificationLoading(false)
    }
  }, [])

  useEffect(() => { refreshNotifications() }, [refreshNotifications, location.pathname])

  return <div className="app-shell">
    <header className="topbar">
      <div className="topbar-main">
        <Brand />
        <div className="topbar-tagline">Ruang pribadi untuk semua kebutuhanmu</div>
        <div className="topbar-actions">
          <div className="notification-wrap">
            <button
              className="icon-button notification-button"
              aria-label="Notifikasi"
              aria-expanded={notificationOpen}
              onClick={() => { setNotificationOpen(!notificationOpen); setProfileOpen(false) }}
            >
              <Bell size={18}/>
              {notifications.actionable > 0 && <span className="notification-badge">
                {notifications.actionable > 9 ? '9+' : notifications.actionable}
              </span>}
            </button>
            {notificationOpen && <div className="notification-menu">
              <div className="notification-head">
                <strong>Notifikasi</strong>
                <Link to="/notifications" onClick={() => setNotificationOpen(false)}>Lihat semua</Link>
              </div>
              {notificationLoading
                ? <div className="list-loading"><Loader2 size={15}/> Memuat notifikasi…</div>
                : notifications.items.length
                  ? <div className="notification-list">
                      {notifications.items.slice(0, 6).map(item =>
                        <NotificationItem key={item.id} item={item} onNavigate={() => setNotificationOpen(false)}/>)}
                    </div>
                  : <div className="notification-empty">Belum ada notifikasi.</div>}
            </div>}
          </div>
          <div className="profile-wrap">
            <button className="profile-button" onClick={() => { setProfileOpen(!profileOpen); setNotificationOpen(false) }}>
              <span className="avatar">{firstName.charAt(0).toUpperCase()}</span>
              <span className="profile-name">{firstName}</span>
              <ChevronDown size={15}/>
            </button>
            {profileOpen && <div className="profile-menu">
              <div className="profile-menu-user"><strong>{user?.name}</strong><span>{user?.email}</span></div>
              <div className="profile-menu-theme">
                <span className="theme-label">WARNA TEMA</span>
                <div className="theme-swatches">
                  {THEMES.map(item => <button
                    key={item.key}
                    type="button"
                    className={`theme-swatch ${item.key}${theme === item.key ? ' chosen' : ''}`}
                    title={item.label}
                    aria-label={`Tema ${item.label}`}
                    aria-pressed={theme === item.key}
                    onClick={() => setTheme(item.key)}
                  />)}
                </div>
              </div>
              <a
                className="profile-menu-link"
                href={waReportUrl('Halo Angga, saya mau lapor masalah pada web RuangKu: ')}
                target="_blank"
                rel="noreferrer"
                onClick={() => setProfileOpen(false)}
              ><MessageCircle size={16}/> Lapor masalah (WhatsApp)</a>
              <button onClick={onLogout}><LogOut size={16}/> Keluar</button>
            </div>}
          </div>
        </div>
      </div>
      <nav className="topnav" aria-label="Navigasi utama">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon
          return <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => { setProfileOpen(false); setNotificationOpen(false) }}
          >
            <Icon size={17}/><span>{item.label}</span>
          </NavLink>
        })}
      </nav>
    </header>

    <main className="page-container">{children}</main>
  </div>
}
