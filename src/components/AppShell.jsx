import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Bell, ChevronDown, Folder, House, ListChecks, LogOut, Wallet } from 'lucide-react'
import Brand from './Brand'

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', icon: House, end: true },
  { to: '/files', label: 'File Saya', icon: Folder },
  { to: '/tasks', label: 'To-Do List', icon: ListChecks },
  { to: '/finance', label: 'Keuangan', icon: Wallet },
]

export default function AppShell({ user, onLogout, children }) {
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
              <span className="profile-name">{firstName}</span>
              <ChevronDown size={15}/>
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
          return <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setProfileOpen(false)}
          >
            <Icon size={17}/><span>{item.label}</span>
          </NavLink>
        })}
      </nav>
    </header>

    <main className="page-container">{children}</main>

    <footer className="app-footer">
      <Brand compact/>
      <span>RuangKu · Ruang kecil untuk mengatur hal besar.</span>
      <button onClick={onLogout}>Keluar akun</button>
    </footer>
  </div>
}
