export default function Brand({ compact = false }) {
  return <div className="brand-lockup">
    <img className="brand-logo" src="/logo.png" alt="RuangKu" />
    {!compact && <div className="brand-name">Ruang<span>Ku</span></div>}
  </div>
}
