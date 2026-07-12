import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Ic, RISK, type RiskKey } from './Icons'

export function RiskBadge({ level, small }: { level: RiskKey; small?: boolean }) {
  const r = RISK[level]
  return (
    <span
      className="risk-badge"
      style={{
        color: r.c,
        background: r.bg,
        borderColor: r.ring,
        fontSize: small ? 11 : 12,
        padding: small ? '3px 8px' : '4px 10px',
      }}
    >
      <span className="dot" style={{ background: r.c }} />
      {r.label}
    </span>
  )
}

export function RiskMeter({ score, level, height = 7 }: { score: number; level: RiskKey; height?: number }) {
  const r = RISK[level]
  const [w, setW] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setW(score), 60)
    return () => clearTimeout(t)
  }, [score])
  return (
    <div className="meter" style={{ height, background: r.bg }}>
      <div className="meter-fill" style={{ width: w + '%', background: r.c, height }} />
    </div>
  )
}

export function ScoreRing({ score, size = 132, stroke = 11 }: { score: number; size?: number; stroke?: number }) {
  const level: RiskKey = score >= 67 ? 'high' : score >= 40 ? 'medium' : 'low'
  const r = RISK[level]
  const radius = (size - stroke) / 2
  const circ = 2 * Math.PI * radius
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (typeof document !== 'undefined' && document.hidden) {
      setVal(score)
      return
    }
    let raf = 0
    const start = performance.now()
    const dur = 1100
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur)
      const eased = 1 - Math.pow(1 - t, 3)
      setVal(Math.round(score * eased))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const safety = setTimeout(() => setVal(score), dur + 250)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(safety)
    }
  }, [score])
  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,.09)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={r.c}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ - (val / 100) * circ}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.1s linear' }}
        />
      </svg>
      <div className="score-ring-label">
        <div className="score-num" style={{ color: r.c }}>{val}</div>
        <div className="score-cap">/ 100 risk</div>
      </div>
    </div>
  )
}

interface BtnProps {
  children: ReactNode
  variant?: 'primary' | 'dark' | 'invert' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  icon?: ReactNode
  iconRight?: ReactNode
  onClick?: () => void
  style?: CSSProperties
  disabled?: boolean
}

export function Btn({ children, variant = 'primary', size = 'md', icon, iconRight, onClick, style, disabled }: BtnProps) {
  return (
    <button className={`btn btn-${variant} btn-${size}`} onClick={onClick} disabled={disabled} style={style}>
      {icon && <span className="btn-ic">{icon}</span>}
      {children}
      {iconRight && <span className="btn-ic">{iconRight}</span>}
    </button>
  )
}

export function CopyBtn({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      className="copy-btn"
      onClick={() => {
        try {
          navigator.clipboard.writeText(text)
        } catch {
          /* ignore */
        }
        setDone(true)
        setTimeout(() => setDone(false), 1400)
      }}
    >
      {done ? <Ic.check s={14} /> : <Ic.copy s={14} />}
      {done ? 'Copied' : label}
    </button>
  )
}
