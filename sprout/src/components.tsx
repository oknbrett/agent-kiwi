import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** Circular macro progress ring with percentage in the middle. */
export function Ring({ pct, color, size = 108, stroke = 9, children }: { pct: number; color: string; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(100, pct))
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ring-track)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped / 100)}
          style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(.22,1,.36,1)' }}
        />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  )
}

/** Bottom sheet with backdrop, matching the original portion-picker sheet. */
export function Sheet({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: ReactNode; title?: string }) {
  const [render, setRender] = useState(open)
  useEffect(() => {
    if (open) setRender(true)
    else {
      const t = setTimeout(() => setRender(false), 260)
      return () => clearTimeout(t)
    }
  }, [open])
  if (!render) return null
  return createPortal(
    <div className={'sheet-backdrop' + (open ? ' open' : '')} onClick={onClose}>
      <div className={'sheet' + (open ? ' open' : '')} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        {title && <div className="sheet-title">{title}</div>}
        {children}
      </div>
    </div>,
    document.body,
  )
}

let toastTimer: ReturnType<typeof setTimeout> | undefined
let toastListener: ((msg: string) => void) | undefined

export function showToast(msg: string) {
  toastListener?.(msg)
}

export function ToastHost() {
  const [msg, setMsg] = useState<string | null>(null)
  useEffect(() => {
    toastListener = (m: string) => {
      setMsg(m)
      clearTimeout(toastTimer)
      toastTimer = setTimeout(() => setMsg(null), 2200)
    }
    return () => {
      toastListener = undefined
    }
  }, [])
  if (!msg) return null
  return <div className="toast">{msg}</div>
}

/** Small labelled stat chip used on the food detail page. */
export function StatChip({ icon, label, value, unit, color }: { icon: ReactNode; label: string; value: string; unit?: string; color: string }) {
  return (
    <div className="stat-chip">
      <div className="stat-chip-head" style={{ color }}>
        {icon}
        <span>{label}</span>
      </div>
      <div className="stat-chip-value">
        {value}
        {unit && <span className="stat-chip-unit"> {unit}</span>}
      </div>
    </div>
  )
}
