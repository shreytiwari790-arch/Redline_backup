import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { s?: number }

const size = (s?: number, fallback = 20) => s ?? fallback

export const Ic = {
  logo: ({ s, ...p }: IconProps) => (
    <svg viewBox="0 0 32 32" width={size(s, 28)} height={size(s, 28)} fill="none" {...p}>
      <rect x="5" y="3" width="22" height="26" rx="3" fill="#fff" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10 11h12M10 16h12M10 21h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M19.5 20.5l8.2-8.2a2 2 0 0 1 2.8 2.8l-8.2 8.2-3.6.8.8-3.6z"
        fill="#E5484D"
        stroke="#16181D"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  ),
  upload: ({ s, ...p }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size(s)} height={size(s)} fill="none" {...p}>
      <path d="M12 16V4m0 0L7 9m5-5l5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),
  file: ({ s, ...p }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size(s)} height={size(s)} fill="none" {...p}>
      <path d="M6 2h7l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M13 2v5h5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  ),
  shield: ({ s, ...p }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size(s)} height={size(s)} fill="none" {...p}>
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  alert: ({ s, ...p }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size(s)} height={size(s)} fill="none" {...p}>
      <path d="M12 3l9.5 16.5a1 1 0 0 1-.87 1.5H3.37a1 1 0 0 1-.87-1.5L12 3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 9v5M12 17.5v.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  spark: ({ s, ...p }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size(s)} height={size(s)} fill="none" {...p}>
      <path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6L12 3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),
  chat: ({ s, ...p }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size(s)} height={size(s)} fill="none" {...p}>
      <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-4 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  ),
  scale: ({ s, ...p }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size(s)} height={size(s)} fill="none" {...p}>
      <path
        d="M12 3v18M7 21h10M5 7l-2.5 6a3 3 0 0 0 5 0L5 7zm14 0l-2.5 6a3 3 0 0 0 5 0L19 7zM5 7h14M5 7L3 5m16 2l2-2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  arrow: ({ s, ...p }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size(s, 18)} height={size(s, 18)} fill="none" {...p}>
      <path d="M5 12h14m0 0l-6-6m6 6l-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  check: ({ s, ...p }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size(s, 18)} height={size(s, 18)} fill="none" {...p}>
      <path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  copy: ({ s, ...p }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size(s, 16)} height={size(s, 16)} fill="none" {...p}>
      <rect x="8" y="8" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  ),
  plus: ({ s, ...p }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size(s, 16)} height={size(s, 16)} fill="none" {...p}>
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  lock: ({ s, ...p }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size(s, 16)} height={size(s, 16)} fill="none" {...p}>
      <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  ),
  bolt: ({ s, ...p }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size(s, 16)} height={size(s, 16)} fill="none" {...p}>
      <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),
  eye: ({ s, ...p }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size(s, 16)} height={size(s, 16)} fill="none" {...p}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  ),
}

export type RiskKey = 'high' | 'medium' | 'low'

export const RISK: Record<RiskKey, { label: string; c: string; bg: string; ring: string; soft: string }> = {
  high: { label: 'High risk', c: '#FF5C5F', bg: 'rgba(255,92,95,.10)', ring: 'rgba(255,92,95,.32)', soft: 'rgba(255,92,95,.07)' },
  medium: { label: 'Medium', c: '#FFB224', bg: 'rgba(255,178,36,.10)', ring: 'rgba(255,178,36,.32)', soft: 'rgba(255,178,36,.07)' },
  low: { label: 'Low', c: '#3DD68C', bg: 'rgba(61,214,140,.10)', ring: 'rgba(61,214,140,.30)', soft: 'rgba(61,214,140,.07)' },
}

export const toneColor = (t: string) =>
  (({ good: '#3DD68C', warn: '#FFB224', bad: '#FF5C5F', neutral: '#9AA0AC' } as Record<string, string>)[t] || '#9AA0AC')
