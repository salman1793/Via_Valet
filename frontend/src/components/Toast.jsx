import { useState, useEffect, useCallback } from 'react'

let _pushToast = null

export function useToast() {
  const push = useCallback((message, type = 'info') => {
    _pushToast?.({ message, type, id: Date.now() })
  }, [])
  return { push }
}

export function ToastContainer() {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    _pushToast = (t) => {
      setToasts(prev => [...prev, t])
      setTimeout(() => {
        setToasts(prev => prev.filter(x => x.id !== t.id))
      }, 4500)
    }
    return () => { _pushToast = null }
  }, [])

  if (!toasts.length) return null

  return (
    <div className="fixed top-5 right-5 z-50 space-y-2.5" style={{ maxWidth: '340px' }}>
      {toasts.map(t => (
        <div key={t.id} className="toast animate-slide-down"
             style={{ minWidth: '280px' }}>
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              {t.type === 'success' && <GoldCheckIcon />}
              {t.type === 'info'    && <GoldInfoIcon />}
              {t.type === 'star'    && <GoldStarIcon />}
            </div>
            <p className="text-sm font-medium text-text-primary leading-snug">
              {t.message}
            </p>
            <button
              className="ml-auto flex-shrink-0 text-text-dim hover:text-text-muted"
              style={{ transition: 'color 0.2s' }}
              onClick={() => setToasts(p => p.filter(x => x.id !== t.id))}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

function GoldCheckIcon() {
  return (
    <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
         style={{ backgroundColor: 'rgba(201,168,76,0.15)' }}>
      <svg className="w-3.5 h-3.5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"/>
      </svg>
    </div>
  )
}
function GoldInfoIcon() {
  return (
    <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
         style={{ backgroundColor: 'rgba(201,168,76,0.15)' }}>
      <svg className="w-3.5 h-3.5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10"/>
        <path strokeLinecap="round" d="M12 8v4M12 16h.01"/>
      </svg>
    </div>
  )
}
function GoldStarIcon() {
  return (
    <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
         style={{ backgroundColor: 'rgba(201,168,76,0.15)' }}>
      <svg className="w-3.5 h-3.5" fill="#C9A84C" viewBox="0 0 24 24">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
    </div>
  )
}
