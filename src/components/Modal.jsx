import { X } from 'lucide-react'

export default function Modal({ title, eyebrow, onClose, children, wide = false }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}
    >
      <div className={wide ? 'transaction-modal modal-wide' : 'transaction-modal'}>
        <div className="modal-head">
          <div>
            {eyebrow && <div className="eyebrow">{eyebrow}</div>}
            <h2>{title}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Tutup">
            <X size={20}/>
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
