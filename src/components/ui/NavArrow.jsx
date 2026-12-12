import { Link } from 'react-router-dom'

/**
 * One navigation arrow for the whole site (2026-12-12, Hero: the classroom
 * arrow was "too faint, make it large and more active ... Update all past
 * and future navigation arrows"). A round gold button with a chevron,
 * a soft breathing glow and a gentle nudge in the direction it points.
 * Reduced motion keeps the glow steady and the chevron still.
 *
 *   dir     'left' | 'right' | 'up' | 'down'
 *   size    'sm' (inline, 36px) | 'md' (48px) | 'lg' (60px, scene arrows)
 *   label   what it does, read by screen readers (required unless decorative)
 *   to      makes it a link; otherwise it is a button (onClick)
 *   decorative  a cue only (not clickable, hidden from screen readers)
 *   active  glow and nudge (default on); off for small inline arrows
 *   color   accent color (defaults to SoveU gold)
 */
const PATHS = {
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  up: 'M5 15l7-7 7 7',
  down: 'M5 9l7 7 7-7',
}
const SIZES = {
  sm: { box: 'h-9 w-9', icon: 'h-4 w-4', stroke: 2.2 },
  md: { box: 'h-12 w-12', icon: 'h-6 w-6', stroke: 2.4 },
  lg: { box: 'h-[60px] w-[60px]', icon: 'h-8 w-8', stroke: 2.6 },
}

export function Chevron({ dir = 'right', className = 'h-4 w-4', stroke = 2.2 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d={PATHS[dir]} stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function NavArrow({ dir = 'right', size = 'md', label, to, onClick, decorative = false, active = true, color, disabled = false, className = '', style, ...rest }) {
  const s = SIZES[size]
  const axis = dir === 'left' || dir === 'right' ? 'x' : 'y'
  const sign = dir === 'left' || dir === 'up' ? -1 : 1
  const classes = [
    'nav-arrow group inline-flex shrink-0 items-center justify-center rounded-full border-2 backdrop-blur-sm transition-[opacity,transform,background-color] duration-300',
    'border-[var(--nav-arrow)] bg-[#0b0906]/70 text-[var(--nav-arrow)] hover:scale-110 hover:bg-[#0b0906]/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--nav-arrow)]',
    active ? 'nav-arrow-active' : '',
    disabled ? 'pointer-events-none opacity-0' : '',
    s.box,
    className,
  ].join(' ')
  const vars = { '--nav-arrow': color || 'var(--color-gold)', '--nudge-x': axis === 'x' ? `${sign * 5}px` : '0px', '--nudge-y': axis === 'y' ? `${sign * 5}px` : '0px', ...style }
  const icon = (
    <span className={active ? 'nav-arrow-icon' : ''}>
      <Chevron dir={dir} className={s.icon} stroke={s.stroke} />
    </span>
  )
  if (decorative)
    return (
      <span aria-hidden="true" className={`${classes} pointer-events-none`} style={vars} {...rest}>
        {icon}
      </span>
    )
  if (to)
    return (
      <Link to={to} aria-label={label} className={classes} style={vars} {...rest}>
        {icon}
      </Link>
    )
  return (
    <button type="button" aria-label={label} onClick={onClick} disabled={disabled} className={classes} style={vars} {...rest}>
      {icon}
    </button>
  )
}
