export default function EmptyState({ icon: Icon, title, text }) {
  return <div className="empty-state">
    <div><Icon size={23}/></div>
    <strong>{title}</strong>
    <span>{text}</span>
  </div>
}
