import { Link } from 'react-router-dom'
import {
  FileText, HardDrive, ListChecks, Trash2, TrendingDown, TrendingUp,
} from 'lucide-react'
import { relativeTime } from '../lib/format'

const ICONS = {
  task: ListChecks,
  trash: Trash2,
  storage: HardDrive,
  file: FileText,
  finance: TrendingUp,
}

export default function NotificationItem({ item, onNavigate }) {
  const isExpense = item.type === 'finance' && item.direction === 'out'
  const Icon = isExpense ? TrendingDown : ICONS[item.type] || FileText

  return <Link
    className="notification-item"
    to={item.to}
    onClick={onNavigate}
  >
    <span className={`notification-icon ${item.type}${isExpense ? ' expense' : ''}`}><Icon size={15}/></span>
    <span className="notification-copy">
      <strong>{item.title}</strong>
      <small>{item.description}</small>
    </span>
    {item.time && <span className="notification-time">{relativeTime(item.time)}</span>}
  </Link>
}
