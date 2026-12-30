import { Link } from 'react-router-dom'

/* small card to promote the globe anywhere on campus. DRAFT copy for Hero's approval. */
export default function CommunityMapPromo({ className = '' }) {
  return (
    <Link to="/community-map" className={`block rounded-2xl border border-[#c9a24b]/55 bg-[#120b07]/85 p-5 text-[#f1e6cf] backdrop-blur transition-colors hover:border-[#f0b24c] ${className}`}>
      <p className="font-[family-name:var(--font-impact)] text-xl uppercase tracking-[0.06em]">Community Globe</p>
      <p className="mt-1 text-[15px] leading-snug text-[#f1e6cf]/85">See where our scholars live, and drop a pin for your city. We save only a count, never a name.</p>
      <span className="mt-3 inline-flex min-h-[44px] items-center rounded-full px-5 text-sm font-semibold text-[#120b07]" style={{ background: '#f0b24c' }}>
        Open the globe
      </span>
    </Link>
  )
}
