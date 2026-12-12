import { Link } from 'react-router-dom'

/**
 * What a scholar sees when a module isn't open to them (Hero, 2026-12-12:
 * a message and a link to subscribe to Vanguard, not the whiteboard).
 */
export default function LockedNotice({ user, klass, compact = false }) {
  const rootedOpens = klass?.tier_required === 'rooted_collective'
  const line = rootedOpens ? 'Rooted Collective and Vanguard members can read all of this class.' : 'Vanguard members can read every module in every class.'
  return (
    <div className={`rounded-sm border border-[var(--color-gold)]/35 bg-[var(--color-onyx-2)]/70 text-center ${compact ? 'mt-5 p-4' : 'mt-8 p-6'}`}>
      <h2 className={`${compact ? 'text-lg' : 'text-2xl'} text-[var(--color-paper)]`}>{user ? 'This module is for members' : 'Join to keep reading'}</h2>
      <p className="mt-3 text-sm leading-relaxed text-[var(--color-titanium)]">
        {line}
        {!user && ' Or create a free Origins account to preview the first module of every class.'}
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link to="/tiers/vanguard" className="rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]">
          Join Vanguard
        </Link>
        {!user && (
          <Link to="/login" className="rounded-sm border border-[var(--color-titanium)]/30 px-5 py-2.5 text-sm text-[var(--color-titanium)] hover:border-[var(--color-gold)]/50">
            Log in
          </Link>
        )}
        <Link to="/paths" className="rounded-sm px-3 py-2.5 text-sm text-[var(--color-titanium)] underline-offset-4 hover:underline">
          Compare paths
        </Link>
      </div>
    </div>
  )
}
