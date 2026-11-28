import { useState } from 'react'
import { Check, Handshake, ShieldCheck } from 'lucide-react'
import Brand from './Brand'

const TERMS_KEY = 'ruangku-terms-accepted'

export default function TermsGate({ children }) {
  const [accepted, setAccepted] = useState(() => {
    try { return localStorage.getItem(TERMS_KEY) === 'yes' } catch { return false }
  })
  const [agreedUse, setAgreedUse] = useState(false)
  const [agreedNoAbuse, setAgreedNoAbuse] = useState(false)

  const canStart = agreedUse && agreedNoAbuse

  function start() {
    if (!canStart) return
    try { localStorage.setItem(TERMS_KEY, 'yes') } catch { /* simpan gagal, tetap lanjut */ }
    setAccepted(true)
  }

  return <>
    {children}
    {!accepted && <div className="modal-backdrop terms-backdrop">
      <div className="terms-modal" role="dialog" aria-modal="true" aria-label="Persetujuan penggunaan">
        <div className="terms-logo"><Brand/></div>
        <div className="terms-credit">By dev <b>:</b> angga</div>
        <h2>Persetujuan penggunaan</h2>
        <p>Sebelum mulai, baca dan setujui ketentuan penggunaan RuangKu berikut ini.</p>

        <label className={`terms-agree ${agreedUse ? 'checked' : ''}`}>
          <input type="checkbox" checked={agreedUse} onChange={e => setAgreedUse(e.target.checked)}/>
          <span className="terms-box"><Check size={13}/></span>
          <span className="terms-text">
            <strong>Setuju menggunakan web sistem</strong>
            <small>Saya akan memakai RuangKu sesuai fungsinya.</small>
          </span>
        </label>

        <label className={`terms-agree ${agreedNoAbuse ? 'checked' : ''}`}>
          <input type="checkbox" checked={agreedNoAbuse} onChange={e => setAgreedNoAbuse(e.target.checked)}/>
          <span className="terms-box"><Check size={13}/></span>
          <span className="terms-text">
            <strong>Setuju tidak menyalah gunakan web sistem</strong>
            <small>Tidak menyalahgunakan sistem untuk hal yang merugikan.</small>
          </span>
        </label>

        <button className="button button-primary button-full terms-start" disabled={!canStart} onClick={start}>
          <Handshake size={16}/> Mulai menggunakan RuangKu
        </button>

        <div className="terms-foot"><ShieldCheck size={13}/> Persetujuan disimpan di perangkat ini.</div>
      </div>
    </div>}
  </>
}
