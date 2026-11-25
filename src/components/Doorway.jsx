/**
 * A literal "doorway" frame, referencing the Paul Rudolph-style brutalist
 * facade Hero shared: asymmetric stacked slab shapes with a tall narrow
 * light-slot (window/door) cut through them. Used to frame each membership
 * tier as a physical threshold you step through, not just a pricing card.
 */
export default function Doorway({ size = 56 }) {
  return (
    <svg viewBox="0 0 56 72" width={size} height={size * (72 / 56)} aria-hidden="true">
      {/* two offset slab towers, per the reference building */}
      <rect x="4" y="6" width="20" height="60" fill="none" stroke="var(--color-titanium)" strokeWidth="1" opacity="0.6" />
      <rect x="22" y="16" width="26" height="50" fill="none" stroke="var(--color-titanium)" strokeWidth="1" opacity="0.6" />
      {/* the tall narrow slot, the "door" itself */}
      <rect x="25" y="20" width="7" height="42" fill="var(--color-gold)" opacity="0.85" />
      <rect x="9" y="12" width="5" height="22" fill="var(--color-paper)" opacity="0.5" />
    </svg>
  )
}
