import { Grid2X2 } from 'lucide-react'

export default function Brand({ compact = false }) {
  return <div className="brand-lockup">
    <div className="brand-symbol"><Grid2X2 size={19} strokeWidth={2.5}/></div>
    {!compact && <div className="brand-name">Ruang<span>Ku</span></div>}
  </div>
}
