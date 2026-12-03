import TierPreview from './TierPreview'

/**
 * /paths (2026-12-03, Hero: sign-up offers should "direct them to /Paths
 * page"). The same path comparison as the home page's #tiers section, as a
 * page of its own, so every "Compare paths" link lands on it whether or not
 * the visitor is signed in (signed in, "/" is the Hub, not the home page).
 */
export default function PathsPage() {
  return (
    <div className="pt-20 md:pt-24">
      <TierPreview />
    </div>
  )
}
