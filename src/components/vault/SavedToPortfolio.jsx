import { Link } from 'react-router-dom'

/**
 * The line shown after work is saved (2026-12-12, Portfolio plan step 5):
 * "Saved to your Portfolio." with "your Portfolio" as a link, so scholars
 * connect the lesson to the place their work is kept. Any text that says
 * "your Portfolio" (badge pins, the capstone) gets the same link.
 */
export default function SavedToPortfolio({ text = 'Saved to your Portfolio.', className = 'text-sm text-[var(--color-titanium)]', as: Tag = 'span' }) {
  const at = text.indexOf('your Portfolio')
  if (at < 0)
    return (
      <Tag className={className}>
        {text}{' '}
        <Link to="/portfolio" className="font-semibold text-[var(--color-gold)] underline underline-offset-2 hover:text-[var(--color-gold-bright)]">
          Open your Portfolio
        </Link>
      </Tag>
    )
  return (
    <Tag className={className}>
      {text.slice(0, at)}
      <Link to="/portfolio" className="font-semibold text-[var(--color-gold)] underline underline-offset-2 hover:text-[var(--color-gold-bright)]">
        your Portfolio
      </Link>
      {text.slice(at + 'your Portfolio'.length)}
    </Tag>
  )
}
