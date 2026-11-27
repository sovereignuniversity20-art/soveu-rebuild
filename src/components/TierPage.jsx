import { useState } from 'react'
import { Link } from 'react-router-dom'

import { TIERS, TIER_ORDER } from '../data/tierContent'
import { LIVE_PLAN_KEYS, startCheckout } from '../lib/checkout'
import { useAuth } from '../lib/AuthContext'

import originsIcon from '../assets/tier-icons/origins-icon.webp'
import rootedIcon from '../assets/tier-icons/rooted-icon.webp'
import vanguardIcon from '../assets/tier-icons/vanguard-icon.webp'

import originsBgVideo from '../assets/tier-backgrounds/video/origins-bg.mp4'
import rootedBgVideo from '../assets/tier-backgrounds/video/rooted-bg.mp4'
import vanguardBgVideo from '../assets/tier-backgrounds/video/vanguard-bg.mp4'

const TIER_ICONS = { origins: originsIcon, rooted: rootedIcon, vanguard: vanguardIcon }
const TIER_BG_VIDEOS = { origins: originsBgVideo, rooted: rootedBgVideo, vanguard: vanguardBgVideo }
const BACKGROUND_FILTERS = {
  origins: 'opacity-60 brightness-[0.3] saturate-[0.65]',
  rooted: 'opacity-70 brightness-[0.14] contrast-[1.15] saturate-[0.35]',
  vanguard: 'opacity-55 brightness-[0.25] saturate-[0.55]',
}

/**
 * Shared layout for all three tier landing pages (built 2026-11-25). One
 * component driven by src/data/tierContent.js rather than three separate
 * page files, since the structure (hero, intro, a list of sections with
 * optional subsections/bullets, pricing, closing CTA, cross-links to the
 * other two tiers) is identical across Origins/Rooted/Vanguard -- only the
 * copy and pricing differ.
 *
 * Routing: separate routes per tier (/tiers/origins, /tiers/rooted,
 * /tiers/vanguard), per Hero's answer, so each is its own shareable/
 * deep-linkable URL rather than a shared slideshow-with-state route.
 *
 * Buy/register CTA: Origins links straight to the existing /signup flow
 * (it's free, no payment needed). Rooted and each Vanguard plan call
 * handleJoin with a `planKey` ("rooted", "vanguard_virtual", "vanguard_stl").
 * Wired to real Stripe Checkout 2026-11-25 via src/lib/checkout.js, but only
 * for plans listed in LIVE_PLAN_KEYS there -- Vanguard St. Louis Metro and
 * any yearly-billing price don't have a Stripe Price ID yet, so they still
 * show the original "checkout opens soon" stub message rather than erroring.
 * Add the plan to LIVE_PLAN_KEYS (and to both Edge Functions' price/tier
 * maps) once its Price ID exists.
 */
export default function TierPage({ tier: tierKey }) {
  const tier = TIERS[tierKey]
  const { user } = useAuth()
  const [joinMessage, setJoinMessage] = useState(null)
  const [needsAuth, setNeedsAuth] = useState(false)
  const [checkoutLoading, setCheckoutLoading] = useState(false)

  async function handleJoin(planKey, label) {
    if (!LIVE_PLAN_KEYS.has(planKey)) {
      setNeedsAuth(false)
      setJoinMessage(
        `Checkout for ${label} isn't live yet, we're finishing payment setup. Check back soon, or reach out directly and we'll get you enrolled.`
      )
      return
    }

    if (!user) {
      setJoinMessage(null)
      setNeedsAuth(true)
      return
    }

    setJoinMessage(null)
    setNeedsAuth(false)
    setCheckoutLoading(true)
    try {
      await startCheckout(planKey)
      // On success the browser is already navigating to Stripe -- no need
      // to clear checkoutLoading, this component is about to unmount.
    } catch {
      setCheckoutLoading(false)
      setJoinMessage('Something went wrong starting checkout. Please try again in a moment.')
    }
  }

  const otherTiers = TIER_ORDER.filter((k) => k !== tierKey)

  return (
    <main className="relative">
      <section className="relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden px-6 pb-16 pt-28 text-center md:px-10">
        <video
          src={TIER_BG_VIDEOS[tierKey]}
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          controlsList="nofullscreen nodownload noremoteplayback noplaybackrate"
          aria-hidden="true"
          tabIndex={-1}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${BACKGROUND_FILTERS[tierKey]}`}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 70% 65% at 50% 40%, rgba(11,11,13,0.7), rgba(11,11,13,0.92) 75%)' }}
        />

        <div className="relative z-10 flex flex-col items-center">
          {/* Recolored gold -> indigo 2026-11-27, same hue-rotate as TierPreview.jsx
              -- see that component for why this value and not a sepia pre-pass. */}
          <img
            src={TIER_ICONS[tierKey]}
            alt=""
            className="h-16 w-16 object-contain [filter:hue-rotate(196deg)_saturate(1.1)_brightness(1.05)] md:h-20 md:w-20"
          />
          <h1 className="mt-6 max-w-3xl font-[var(--font-display)] text-4xl font-semibold text-[var(--color-paper)] md:text-6xl">
            {tier.name}
          </h1>
          <p className="mt-4 max-w-xl text-base font-medium uppercase tracking-wide text-[var(--color-gold)] md:text-lg">
            {tier.eyebrow}
          </p>
          {tier.price && (
            <p className="mt-5 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/60 px-5 py-2 text-sm text-[var(--color-titanium)]">
              {tier.price}
            </p>
          )}
          <p className="mt-8 max-w-2xl rounded-sm bg-[var(--color-onyx)]/55 px-5 py-4 text-base leading-relaxed text-[var(--color-titanium)] backdrop-blur-[1px] md:text-lg">
            {tier.intro}
          </p>
        </div>
      </section>

      <div className="relative mx-auto max-w-3xl space-y-16 px-6 py-16 md:px-0">
        {tier.sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-[var(--font-display)] text-2xl font-semibold text-[var(--color-paper)] md:text-3xl">
              {section.title}
            </h2>

            {section.body && (
              <p className="mt-4 text-base leading-relaxed text-[var(--color-titanium)] md:text-lg">{section.body}</p>
            )}

            {section.bullets && (
              <ul className="mt-4 space-y-2">
                {section.bullets.map((b) => (
                  <li key={b} className="flex gap-3 text-base leading-relaxed text-[var(--color-titanium)] md:text-lg">
                    <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-gold)]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}

            {section.trailing && (
              <p className="mt-4 text-base leading-relaxed text-[var(--color-titanium)] md:text-lg">{section.trailing}</p>
            )}

            {section.subsections && (
              <div className="mt-8 space-y-8">
                {section.subsections.map((sub) => (
                  <div
                    key={sub.title}
                    className="rounded-sm border border-[var(--color-onyx-2)] bg-[var(--color-onyx)]/50 px-5 py-5 md:px-6 md:py-6"
                  >
                    <h3 className="font-[var(--font-display)] text-xl font-semibold text-[var(--color-gold)] md:text-2xl">
                      {sub.title}
                    </h3>
                    {sub.body && (
                      <p className="mt-3 text-base leading-relaxed text-[var(--color-titanium)] md:text-lg">{sub.body}</p>
                    )}
                    {sub.bullets && (
                      <ul className="mt-3 space-y-2">
                        {sub.bullets.map((b) => (
                          <li key={b} className="flex gap-3 text-base leading-relaxed text-[var(--color-titanium)] md:text-lg">
                            <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-gold)]" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {sub.trailing && (
                      <p className="mt-3 text-base leading-relaxed text-[var(--color-titanium)] md:text-lg">{sub.trailing}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}

        {tier.plans && (
          <section>
            <h2 className="font-[var(--font-display)] text-2xl font-semibold text-[var(--color-paper)] md:text-3xl">
              Investment
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {tier.plans.map((plan) => (
                <div
                  key={plan.key}
                  className="flex flex-col rounded-sm border border-[var(--color-gold)]/25 bg-[var(--color-onyx)]/55 px-6 py-6"
                >
                  <h3 className="font-[var(--font-display)] text-xl font-semibold text-[var(--color-paper)]">{plan.name}</h3>
                  <p className="mt-2 text-2xl font-semibold text-[var(--color-gold)]">{plan.price}</p>
                  <p className="text-sm text-[var(--color-titanium)]">{plan.priceAlt}</p>
                  <p className="mt-4 flex-1 text-base leading-relaxed text-[var(--color-titanium)]">{plan.description}</p>
                  <button
                    type="button"
                    disabled={checkoutLoading}
                    onClick={() => handleJoin(plan.key, plan.name)}
                    className="mt-6 rounded-sm bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-onyx)] transition-colors hover:bg-[var(--color-gold-bright)] disabled:opacity-60"
                  >
                    {checkoutLoading ? 'Redirecting...' : `Choose ${plan.name}`}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-sm border border-[var(--color-gold)]/25 bg-[var(--color-onyx)]/55 px-6 py-10 text-center md:px-10">
          <h2 className="font-[var(--font-display)] text-2xl font-semibold text-[var(--color-paper)] md:text-3xl">
            {tier.closing.title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[var(--color-titanium)] md:text-lg">
            {tier.closing.body}
          </p>

          {!tier.plans &&
            (tierKey === 'origins' ? (
              <Link
                to="/signup"
                className="mt-6 inline-block rounded-sm bg-[var(--color-gold)] px-6 py-3 text-sm font-medium text-[var(--color-onyx)] transition-colors hover:bg-[var(--color-gold-bright)]"
              >
                {tier.closing.cta}
              </Link>
            ) : (
              <button
                type="button"
                disabled={checkoutLoading}
                onClick={() => handleJoin(tierKey, tier.name)}
                className="mt-6 rounded-sm bg-[var(--color-gold)] px-6 py-3 text-sm font-medium text-[var(--color-onyx)] transition-colors hover:bg-[var(--color-gold-bright)] disabled:opacity-60"
              >
                {checkoutLoading ? 'Redirecting...' : tier.closing.cta}
              </button>
            ))}

          {needsAuth && (
            <p className="mx-auto mt-4 max-w-md text-sm text-[var(--color-titanium)]">
              Create an account first, then come back to this page to finish checkout.{' '}
              <Link to="/signup" className="text-[var(--color-gold)] underline">
                Sign up
              </Link>
            </p>
          )}

          {joinMessage && <p className="mx-auto mt-4 max-w-md text-sm text-[var(--color-titanium)]">{joinMessage}</p>}
        </section>

        <section className="text-center">
          <p className="text-sm uppercase tracking-wide text-[var(--color-titanium)]">Explore the other paths</p>
          <div className="mt-4 flex flex-col items-center justify-center gap-3 md:flex-row md:gap-6">
            {otherTiers.map((key) => (
              <Link
                key={key}
                to={`/tiers/${key}`}
                className="rounded-sm border border-[var(--color-gold)]/25 px-5 py-3 text-sm text-[var(--color-paper)] transition-colors hover:border-[var(--color-gold)] hover:text-[var(--color-gold)]"
              >
                {TIERS[key].name}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
