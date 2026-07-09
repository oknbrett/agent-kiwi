import type { CSSProperties } from 'react'

interface IconProps {
  size?: number
  color?: string
  strokeWidth?: number
  style?: CSSProperties
}

function Svg({ size = 24, color = 'currentColor', strokeWidth = 1.9, style, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export const ChevronLeft = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.4}><path d="M15 18l-6-6 6-6" /></Svg>
)
export const ChevronRight = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.4}><path d="M9 18l6-6-6-6" /></Svg>
)
export const ChevronDown = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.4}><path d="M6 9l6 6 6-6" /></Svg>
)
export const CaretDown = (p: IconProps) => (
  <svg width={p.size ?? 14} height={p.size ?? 14} viewBox="0 0 24 24" fill={p.color ?? 'currentColor'} style={p.style} aria-hidden="true">
    <path d="M6.5 9.5h11L12 16z" />
  </svg>
)
export const Close = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.3}><path d="M18 6L6 18M6 6l12 12" /></Svg>
)
export const Plus = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.4}><path d="M12 5v14M5 12h14" /></Svg>
)
export const Check = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.6}><path d="M4.5 12.5l5 5 10-11" /></Svg>
)
export const SearchIcon = (p: IconProps) => (
  <Svg {...p}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.2-4.2" /></Svg>
)
export const Heart = ({ filled, ...p }: IconProps & { filled?: boolean }) => (
  <svg width={p.size ?? 24} height={p.size ?? 24} viewBox="0 0 24 24" fill={filled ? (p.color ?? 'currentColor') : 'none'} stroke={p.color ?? 'currentColor'} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" style={p.style} aria-hidden="true">
    <path d="M12 20.3S3.5 15.4 3.5 9.6C3.5 6.6 5.9 4.5 8.4 4.5c1.6 0 3 .8 3.6 2 .6-1.2 2-2 3.6-2 2.5 0 4.9 2.1 4.9 5.1 0 5.8-8.5 10.7-8.5 10.7z" />
  </svg>
)
export const HeartSolid = (p: IconProps) => <Heart filled {...p} />
export const Dots = (p: IconProps) => (
  <svg width={p.size ?? 24} height={p.size ?? 24} viewBox="0 0 24 24" fill={p.color ?? 'currentColor'} style={p.style} aria-hidden="true">
    <circle cx="12" cy="5" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="12" cy="19" r="1.7" />
  </svg>
)
export const CartPlus = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 4h2l2.4 11.2a1.6 1.6 0 0 0 1.6 1.3h7.6a1.6 1.6 0 0 0 1.6-1.2L20.5 8H6" />
    <circle cx="9.5" cy="20" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="16.5" cy="20" r="1.4" fill="currentColor" stroke="none" />
    <path d="M14.5 3.5v5M12 6h5" />
  </Svg>
)
export const Cart = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 4h2l2.4 11.2a1.6 1.6 0 0 0 1.6 1.3h7.6a1.6 1.6 0 0 0 1.6-1.2L20.5 8H6" />
    <circle cx="9.5" cy="20" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="16.5" cy="20" r="1.4" fill="currentColor" stroke="none" />
  </Svg>
)
export const DiaryIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="4" y="4.5" width="16" height="16.5" rx="3" />
    <path d="M8 2.5v4M16 2.5v4" />
    <path d="M8.5 13.5l2.5 2.5 4.5-5" />
  </Svg>
)
export const Person = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="8" r="3.6" />
    <path d="M5.5 20.5c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5" />
  </Svg>
)
export const Flame = (p: IconProps) => (
  <Svg {...p} strokeWidth={1.8}>
    <path d="M12 21c-3.9 0-6.5-2.6-6.5-6.1 0-2.5 1.3-4.4 2.6-5.9.4 1 1 1.8 1.9 2.3C10 8.6 10.6 5 13.5 3c-.3 2.2.6 3.5 1.8 4.8 1.4 1.5 3.2 3.3 3.2 7.1 0 3.5-2.6 6.1-6.5 6.1z" />
    <path d="M12 21c-1.8 0-3-1.4-3-3.1 0-1.5 1-2.6 3-4.2 2 1.6 3 2.7 3 4.2 0 1.7-1.2 3.1-3 3.1z" />
  </Svg>
)
export const CarbsIcon = (p: IconProps) => (
  <Svg {...p} strokeWidth={1.8}>
    <path d="M12 21V9" />
    <path d="M12 9C12 5.5 9.5 3.5 6.5 3.5 6.5 7 9 9 12 9z" />
    <path d="M12 14c0-3 2.3-4.8 5.5-4.8 0 3.3-2.5 4.8-5.5 4.8z" />
    <path d="M12 20c0-3-2.3-4.8-5.5-4.8 0 3.3 2.5 4.8 5.5 4.8z" />
  </Svg>
)
export const DropIcon = (p: IconProps) => (
  <Svg {...p} strokeWidth={1.8}>
    <path d="M12 3.5c3.5 4.2 6 7.2 6 10.3A6 6 0 0 1 6 13.8c0-3.1 2.5-6.1 6-10.3z" />
    <path d="M9.5 14.5a2.8 2.8 0 0 0 2.3 2.9" />
  </Svg>
)
export const FatIcon = (p: IconProps) => (
  <Svg {...p} strokeWidth={1.8}>
    <path d="M12 3.5c3.5 4.2 6 7.2 6 10.3A6 6 0 0 1 6 13.8c0-3.1 2.5-6.1 6-10.3z" />
    <circle cx="10" cy="11" r="0.5" fill="currentColor" /><circle cx="13.5" cy="13" r="0.5" fill="currentColor" />
    <circle cx="10.5" cy="15.5" r="0.5" fill="currentColor" /><circle cx="14" cy="16.5" r="0.5" fill="currentColor" />
  </Svg>
)
export const HeartBeat = (p: IconProps) => (
  <svg width={p.size ?? 24} height={p.size ?? 24} viewBox="0 0 24 24" fill={p.color ?? 'currentColor'} style={p.style} aria-hidden="true">
    <path d="M12 20.3S3.5 15.4 3.5 9.6C3.5 6.6 5.9 4.5 8.4 4.5c1.6 0 3 .8 3.6 2 .6-1.2 2-2 3.6-2 2.5 0 4.9 2.1 4.9 5.1 0 5.8-8.5 10.7-8.5 10.7z" />
  </svg>
)
export const Walk = (p: IconProps) => (
  <Svg {...p} strokeWidth={2}>
    <circle cx="13" cy="4.5" r="1.6" fill="currentColor" stroke="none" />
    <path d="M12.7 8l-2.9 1.7-1 3M12.7 8l1 4-1.8 4.5-1 4M12.7 8l1.2 3.7 2.8 1.3M10.9 16.5l-2.7 3.6" />
  </Svg>
)
export const Bike = (p: IconProps) => (
  <Svg {...p} strokeWidth={1.9}>
    <circle cx="6" cy="16.5" r="3.4" />
    <circle cx="18" cy="16.5" r="3.4" />
    <path d="M6 16.5l3.5-6h6l2.5 6M9.5 10.5h-2M14 7.5h2.5" />
    <circle cx="14.6" cy="5" r="1.3" fill="currentColor" stroke="none" />
  </Svg>
)
export const Run = (p: IconProps) => (
  <Svg {...p} strokeWidth={2}>
    <circle cx="14.5" cy="4.5" r="1.6" fill="currentColor" stroke="none" />
    <path d="M14 8l-3.6 1.2-1.7 2.8M14 8l.6 4.3-2.8 3.2-.6 4M14 8l2.4 3.2 3.1.5M11.8 15.5l-3.4-.7-2.6 2.4" />
  </Svg>
)
export const Barcode = (p: IconProps) => (
  <Svg {...p} strokeWidth={1.8}>
    <path d="M4 7V4.5h2.5M20 7V4.5h-2.5M4 17v2.5h2.5M20 17v2.5h-2.5" />
    <path d="M8 8.5v7M11 8.5v7M13.5 8.5v7M16 8.5v7" strokeWidth={1.6} />
  </Svg>
)
export const AiScan = (p: IconProps) => (
  <Svg {...p} strokeWidth={1.8}>
    <path d="M4 7V4.5h2.5M20 7V4.5h-2.5M4 17v2.5h2.5M20 17v2.5h-2.5" />
    <circle cx="12" cy="12" r="3.4" />
    <path d="M12 10.9v2.2M10.9 12h2.2" strokeWidth={1.5} />
  </Svg>
)
export const Trash = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4.5 6.5h15M9.5 6V4.5h5V6M6.5 6.5l.8 13a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4l.8-13" />
    <path d="M10 10.5v6M14 10.5v6" />
  </Svg>
)
export const Pencil = (p: IconProps) => (
  <Svg {...p}><path d="M4 20l.9-3.8L15.6 5.5a2 2 0 0 1 2.9 0 2 2 0 0 1 0 2.9L7.8 19.1 4 20z" /></Svg>
)
export const Share = (p: IconProps) => (
  <Svg {...p}><path d="M12 15V3.5M8 7l4-3.5L16 7" /><path d="M5 12v7.5h14V12" /></Svg>
)
export const SproutLogo = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 21v-8" stroke="#57ab5a" strokeWidth="2" strokeLinecap="round" />
    <path d="M12 13c0-4-2.8-6.5-6.5-6.5C5.5 10.5 8.2 13 12 13z" fill="#78c47a" />
    <path d="M12 13c0-4 2.8-6.5 6.5-6.5C18.5 10.5 15.8 13 12 13z" fill="#57ab5a" />
  </svg>
)
