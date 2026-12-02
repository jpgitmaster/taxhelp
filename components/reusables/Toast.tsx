import { useEffect, useState } from 'react'
import scss from './styles/Toast.module.scss'

export interface ToastAction {
  label: string
  onClick: () => void
  variant?: 'primary' | 'secondary'
}

interface PropsDefinition {
  show: boolean
  type?: 'success' | 'error' | 'info'
  title: string
  description?: string
  actions?: ToastAction[]
  durationMs?: number
  onClose?: () => void
}

const ICONS = {
  success: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  error: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  info: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  ),
}

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

const Toast = ({ show, type = 'success', title, description, actions, durationMs, onClose }: PropsDefinition) => {
  const [visible, setVisible] = useState(show)
  const [closing, setClosing] = useState(false)
  const [playKey, setPlayKey] = useState(0)

  const dismiss = () => {
    setClosing(true)
    setTimeout(() => {
      setVisible(false)
      setClosing(false)
      onClose?.()
    }, 200)
  }

  useEffect(() => {
    if (!show) {
      setVisible(false)
      return
    }
    setVisible(true)
    setClosing(false)
    setPlayKey(prev => prev + 1)

    if (!durationMs) return
    const timer = setTimeout(dismiss, durationMs)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show])

  if (!visible) return null

  return (
    <div className={scss.toast + (closing ? ' ' + scss.closing : '')} key={playKey}>
      <div className={scss.icon + ' ' + scss[type]}>
        {ICONS[type]}
      </div>
      <div className={scss.body}>
        <p className={scss.title}>{title}</p>
        {description && <p className={scss.description}>{description}</p>}
        {actions && actions.length > 0 && (
          <div className={scss.actions}>
            {actions.map(action => (
              <button
                key={action.label}
                type="button"
                className={scss.actionBtn + ' ' + scss[action.variant || 'primary']}
                onClick={action.onClick}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <button type="button" className={scss.closeBtn} aria-label="Dismiss" onClick={dismiss}>
        <CloseIcon />
      </button>
    </div>
  )
}

export default Toast
