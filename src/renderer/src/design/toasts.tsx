import { useEffect, useState } from 'react'
import { useLabels } from './theme'

import { noticeEvent, type Notice } from './notify'

export function ToastStack(): React.JSX.Element {
  const [notices, setNotices] = useState<Notice[]>([])
  const t = useLabels()

  useEffect(() => {
    const timers = new Set<number>()
    function receive(event: Event): void {
      const item = (event as CustomEvent<Notice>).detail
      setNotices((current) => [...current.slice(-2), item])
      if (item.error) return
      const timer = window.setTimeout(() => {
        timers.delete(timer)
        setNotices((current) => current.filter((notice) => notice.id !== item.id))
      }, 4000)
      timers.add(timer)
    }
    window.addEventListener(noticeEvent, receive)
    return () => {
      window.removeEventListener(noticeEvent, receive)
      timers.forEach((timer) => clearTimeout(timer))
    }
  }, [])

  return (
    <div className="sd-toasts" aria-label={t('Notifications', 'Notifications')}>
      {notices.map(({ id, message, error }) => (
        <div key={id} className="sd-toast" data-error={error}>
          <span role={error ? 'alert' : 'status'}>{message}</span>
          <button
            type="button"
            onClick={() => setNotices((current) => current.filter((item) => item.id !== id))}
            aria-label={t('Fermer la notification', 'Dismiss notification')}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
