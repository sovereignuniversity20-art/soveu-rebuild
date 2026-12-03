import { Link } from 'react-router-dom'

/**
 * Shown when work can't be kept (2026-12-02). Vault saving comes with
 * The Rooted Collective and The Vanguard only, so a guest and a signed-in
 * Origins (free) scholar both get a note pointing to the paths.
 *
 * kind: 'guest' | 'free'. what: the thing not kept ("this", "this work",
 * "your web"). Guests compare paths on the home page; signed in, "/" is the
 * Hub, so they go to The Rooted Collective's page instead.
 */
export default function VaultNote({ kind, what = 'this', className = 'mt-2 text-xs text-[var(--color-titanium)]' }) {
  const lead =
    kind === 'free'
      ? `Your Origins path does not include a vault, so ${what} is not kept.`
      : `You are previewing as a guest, so ${what} is not kept.`
  return (
    <span className={className}>
      {lead} Saving to a vault comes with The Rooted Collective and The Vanguard.{' '}
      {kind === 'free' ? (
        <Link to="/tiers/rooted" className="text-[var(--color-gold)] hover:underline">
          Compare paths
        </Link>
      ) : (
        <Link to="/" state={{ scrollToTiers: true }} className="text-[var(--color-gold)] hover:underline">
          Compare paths
        </Link>
      )}
    </span>
  )
}
