import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'

const ToastContext = createContext(() => {})

export function ToastProvider({ children }) {
  const [message, setMessage] = useState('')
  const timer = useRef(null)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const notify = useCallback((text) => {
    setMessage(text)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage(''), 2600)
  }, [])

  return <ToastContext.Provider value={notify}>
    {children}
    {message && <div className="toast"><CheckCircle2 size={17}/>{message}</div>}
  </ToastContext.Provider>
}

export const useToast = () => useContext(ToastContext)
