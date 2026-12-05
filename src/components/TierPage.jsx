import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'

import { TIERS, TIER_ORDER } from '../data/tierContent'
import { LIVE_PLAN_KEYS, startCheckout } from '../lib/checkout'
import { useAuth } from '../lib/AuthContext'
import { useReadingTheme } from '../lib/readingTheme'
import ReadingThemeToggle from './ReadingThemeToggle'

import originsIcon from '../assets/tier-icons/origins-icon.webp'
import rootedIcon from '../assets/tier-icons/rooted-icon.webp'
import vanguardIcon from '../assets/tier-icons/vanguard-icon.webp'

import originsBgVideo from '../assets/tier-backgrounds/video/origins-bg.mp4'
import rootedBgVideo from '../assets/tier-backgrounds/video/rooted-bg.mp4'
import vanguardBgVideo from '../assets/tier-backgrounds/video/vanguard-bg.mp4'

import originsMapPhoto from '../assets/tiers/origins-map.webp'
import originsSectionVideo from '../assets/tiers/video/origins-section-bg.mp4'
import rootedTablePhoto from '../assets/tiers/rooted-table.webp'
import rootedSectionVideo from '../assets/tiers/video/rooted-section-bg.mp4'
import vanguardSectionVideo from '../assets/tiers/video/vanguard-section-bg.mp4'
import vanguardTestTubesPhoto from '../assets/tiers/vanguard-test-tubes.webp'

const TIER_ICONS = { origins: originsIcon, rooted: rootedIcon, vanguard: vanguardIcon }
const TIER_BG_VIDEOS = { origins: originsBgVideo, rooted: rootedBgVideo, vanguard: vanguardBgVideo }
const BACKGROUND_FILTERS = {
  origins: 'opacity-60 brightness-[0.3] saturate-[0.65]',
  rooted: 'opacity-70 brightness-[0.14] contrast-[1.15] saturate-[0.35]',
  vanguard: 'opacity-55 brightness-[0.25] saturate-[0.55]',
}

/**
 * Second batch of per-tier media (2026-11-27), placed mid-page rather than
 * in the existing hero -- Hero's spec was "between the top paragraph and
 * 'What is X?'" for Origins/Rooted, and two separate spots for Vanguard.
 * Per Hero's own answer when asked, this gets NO repeated giant tier-name
 * type behind the photo (unlike the Sovereign Philosophy page this was
 * modeled on) -- just the same large-scale, full-bleed photo-over-video
 * treatment, to see how it reads before deciding whether to add type later.
 *
 * `topMedia`: rendered once, directly after the hero section and before the
 * `tier.sections` list -- this is the "top paragraph -> What is X?" gap.
 * Origins/Rooted get a photo (real alpha cutout) floating over a looping
 * video backdrop; Vanguard gets video only here (per Hero's wording, the
 * test-tubes photo goes in a different spot entirely -- see `midInsert`).
 *
 * `midInsert`: Vanguard-only. Hero's asked placement ("between 'Full Access
 * to the SoveU Learning Ecosystem' and 'Live Monthly Support & Connection'")
 * falls between two *subsections* of the same "What's Included" section,
 * not between top-level sections -- `afterSubsectionTitle` names the
 * subsection this renders right after, matched against tierContent.js's
 * own subsection titles so this still breaks loudly (nothing renders) if
 * that copy ever changes rather than silently drifting out of place.
 */
const TIER_MEDIA = {
  origins: {
    // `mobilePhotoFit: 'height'` -- round 7 (2026-11-28), Hero's direct "move
    // image of girls at table down to bottom of background where the girls
    // legs cut off, same rules as everywhere else" -- CHANGED to 'width'
    // round 9 (same day), her direct follow-up: height-based zoom (122% of
    // container height, width auto) cropped symmetrically off both left and
    // right edges to get there, and this photo's left-side adult is close
    // enough to that edge in the original frame that the crop took most of
    // them out, leaving just an arm/hand -- "left girl is cut off, scale
    // down to fit frame." Width mode (same as Rooted below) sizes by width
    // instead (100%, i.e. edge-to-edge, height auto) so nobody is cropped
    // off left or right; it's a shallower crop overall (some open background
    // may show above the photo now, since this photo's 4:3 ratio no longer
    // needs to stretch past the container's own height to reach full width).
    topMedia: { photo: originsMapPhoto, video: originsSectionVideo, videoFilter: '', mobilePhotoFit: 'width' },
  },
  rooted: {
    // `mobilePhotoFit: 'width'` -- round 7, Hero's direct "scale image of
    // youth up to meet vertical background border, keep image on bottom
    // edge of background frame": unlike Origins, the ask here is specifically
    // about reaching the left/right edges, so this one scales by width
    // instead of height (both still bottom-anchored).
    topMedia: { photo: rootedTablePhoto, video: rootedSectionVideo, videoFilter: '', mobilePhotoFit: 'width' },
  },
  vanguard: {
    topMedia: { photo: null, video: vanguardSectionVideo, videoFilter: 'brightness-[0.65] saturate-[0.85]' },
    midInsert: { afterSubsectionTitle: 'Full Access to the SoveU Learning Ecosystem', photo: vanguardTestTubesPhoto },
  },
}

/** Full-bleed photo-over-video block for the "top paragraph -> What is X?" gap. */
function TierTopMedia({ media }) {
  if (!media) return null

  // Video-only case (Vanguard: `photo: null`) reverted 2026-11-28 to its
  // original full-bleed treatment, per Hero's direct "revert the vanguard
  // vid back to full screen width I didnt say to change that": round 2's
  // bordered frame (below) was built specifically to fix Origins/Rooted's
  // photo-inside-a-border problem ("keep the blue flurry background inside
  // the border with the youth") -- Vanguard has no photo to frame, so it
  // never needed or asked for that treatment, and got swept into it only
  // because this component didn't distinguish the two cases. No border, no
  // width cap -- full width/height, same as every other full-bleed video
  // background on the site.
  if (!media.photo) {
    return (
      <div className="relative min-h-[46vh] overflow-hidden md:min-h-[70vh]">
        <video
          src={media.video}
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          controlsList="nofullscreen nodownload noremoteplayback noplaybackrate"
          aria-hidden="true"
          tabIndex={-1}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${media.videoFilter}`}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 75% 70% at 50% 50%, rgba(11,11,13,0.25), rgba(11,11,13,0.8) 85%)' }}
        />
      </div>
    )
  }

  return (
    // Round 2 (2026-11-28), per Hero's direct follow-up on round 1's
    // bordered-photo-only treatment: "keep the blue flurry background
    // inside the border with the youth. outside the box use the black
    // starry background found elsewhere on the site." Round 1 framed only
    // the photo and left the video bleeding full-width behind it; now the
    // video (and its tint) move inside the SAME frame as the photo, and the
    // outer container goes back to a plain transparent background on
    // desktop so StarField (rendered globally behind every route, see
    // PhilosophyPage's Core Values cards for the same pattern) shows
    // through outside the frame. md:min-h-0 replaces the fixed md:min-h
    // from round 1 -- the frame below now sets its own height via
    // aspect-ratio, so the outer container doesn't need to force one.
    <div className="relative flex min-h-[46vh] items-center justify-center overflow-hidden px-6 py-10 md:min-h-0 md:overflow-visible md:py-16">
      {/* `contents` (mobile): generates no box of its own, so video/overlay/
          photo lay out exactly as direct children of the outer div above,
          same as round 1 and the original build -- mobile untouched.
          `md:block` cancels `contents` at the breakpoint, turning this into
          the actual bordered card that contains video + photo together. */}
      <div className="contents md:relative md:block md:aspect-[4/3] md:w-[min(85vw,900px)] md:overflow-hidden md:rounded-sm md:border md:border-[var(--color-gold)]/35 md:shadow-[0_0_60px_rgba(0,0,0,0.55)]">
        <video
          src={media.video}
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          controlsList="nofullscreen nodownload noremoteplayback noplaybackrate"
          aria-hidden="true"
          tabIndex={-1}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${media.videoFilter}`}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 75% 70% at 50% 50%, rgba(11,11,13,0.25), rgba(11,11,13,0.8) 85%)' }}
        />
        {/* Round 1 gave the photo its own border/rounded/shadow (see git
            history); round 2 drops all of that from the photo itself,
            since the frame div above now supplies one shared border for
            video + photo together, per Hero's "keep... inside the border
            with the youth" -- a border on the photo alone, nested inside
            the frame's own border, would have doubled up.

            Round 7 (2026-11-28) changes the mobile treatment again, per
            Hero's direct per-tier asks. Previously the photo sat in normal
            flow (`relative`, intrinsic size, centered by the flex container
            above) -- a plain floating cutout with no cropping. Now it's
            `absolute`, anchored to the bottom of the outer `relative
            min-h-[46vh] overflow-hidden` container, and deliberately
            oversized past one edge so that edge bleeds off and gets clipped
            by that `overflow-hidden` -- the same bottom-anchored,
            oversized-and-cropped technique already used for the photo bands
            in ApproachesToLearning's Land Stewardship slide.

            Origins ("move image of girls at table down to bottom... where
            the girls legs cut off") scales by HEIGHT (122% of the
            container, width auto) so the excess gets clipped off the TOP,
            pushing the visible crop down until the legs sit right at the
            bottom edge. Rooted ("scale image of youth up to meet vertical
            background border... bottom edge") scales by WIDTH instead
            (100%, i.e. edge-to-edge, height auto) since that ask was
            specifically about reaching the left/right edges, not about
            cropping; bottom-anchoring is shared by both. md:absolute
            md:inset-0 (+ md:translate-x-0 to zero out Origins' centering
            transform) restores the original desktop treatment untouched --
            a full-frame md:object-cover photo, no cropping logic needed
            there since the frame itself already clips via overflow-hidden. */}
        <img
          src={media.photo}
          alt=""
          className={`absolute bottom-0 z-10 max-w-none object-contain drop-shadow-[0_24px_50px_rgba(0,0,0,0.6)] md:absolute md:inset-0 md:h-full md:w-full md:max-w-none md:translate-x-0 md:object-cover md:drop-shadow-none ${
            media.mobilePhotoFit === 'width'
              ? 'inset-x-0 h-auto w-full'
              : 'left-1/2 h-[122%] w-auto -translate-x-1/2'
          }`}
        />
      </div>
    </div>
  )
}

/** Bordered photo panel for Vanguard's mid-page insert -- not a cutout, so it's framed rather than bled. */
function TierFramedPhoto({ src }) {
  return (
    <div className="my-8 flex justify-center">
      <img
        src={src}
        alt=""
        className="w-full max-w-md rounded-sm border border-[var(--color-gold)]/25 object-cover shadow-[0_18px_40px_rgba(0,0,0,0.5)]"
      />
    </div>
  )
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
/** A map pin, drawn inline so it takes the gold. Decorative. */
function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[var(--color-gold)]" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"
      />
    </svg>
  )
}

export default function TierPage({ tier: tierKey }) {
  const tier = TIERS[tierKey]
  const { user } = useAuth()
  const { isLight, toggle } = useReadingTheme()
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
          <h1 className="mt-6 max-w-3xl font-display text-4xl font-semibold text-[var(--color-paper)] md:text-6xl">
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
          {/* Where a path meets (2026-12-05, Hero: the Rooted Collective
              page must say plainly that it's for families in and around the
              St. Louis metro area). Shown only when the tier has one. */}
          {tier.location && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-sm border border-[var(--color-gold)]/60 bg-[var(--color-onyx)]/75 px-4 py-2 text-sm font-medium text-[var(--color-paper)] md:text-base">
              <PinIcon />
              {tier.location}
            </p>
          )}
          {tier.locationNote && (
            <p className="mt-2 max-w-md text-sm text-[var(--color-titanium)]">{tier.locationNote}</p>
          )}
          <p className="mt-8 max-w-2xl rounded-sm bg-[var(--color-onyx)]/55 px-5 py-4 text-base leading-relaxed text-[var(--color-titanium)] backdrop-blur-[1px] md:text-lg">
            {tier.intro}
          </p>
        </div>
      </section>

      <TierTopMedia media={TIER_MEDIA[tierKey]?.topMedia} />

      {/* Scoped light-reading mode (2026-11-29): wraps the whole explainer
          body -- sections/bullets, Investment pricing, closing CTA, the
          other-tiers links -- not the hero or TierTopMedia's full-bleed
          video/photo sections above, which stay dark on purpose. Gold CTA
          buttons in here use the fixed --color-ink-on-gold text token (see
          index.css), so they stay legible in both themes. */}
      {/* bg-[var(--color-onyx)] here (not just on inner panels) matters:
          `.reading-light` only overrides the CSS custom properties for
          this element's descendants -- it does nothing for <body>'s own
          background showing through any gaps, since body is an ancestor,
          not a descendant. Painting the full region explicitly is what
          actually makes the light background show up edge-to-edge. */}
      <div className={`bg-[var(--color-onyx)] ${isLight ? 'reading-light' : ''}`}>
      <div className="relative mx-auto max-w-3xl px-6 pt-10 md:px-0">
        <div className="flex justify-end">
          <ReadingThemeToggle isLight={isLight} onToggle={toggle} />
        </div>
      </div>
      <div className="relative mx-auto max-w-3xl space-y-16 px-6 py-16 md:px-0">
        {tier.sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-display text-2xl font-semibold text-[var(--color-paper)] md:text-3xl">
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
                  <Fragment key={sub.title}>
                  <div
                    className="rounded-sm border border-[var(--color-onyx-2)] bg-[var(--color-onyx)]/50 px-5 py-5 md:px-6 md:py-6"
                  >
                    <h3 className="font-display text-xl font-semibold text-[var(--color-gold)] md:text-2xl">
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
                  {/* Vanguard's test-tubes photo, inserted right after the matching
                      subsection -- see TIER_MEDIA.vanguard.midInsert above for why
                      this is matched by title rather than a hardcoded index. */}
                  {TIER_MEDIA[tierKey]?.midInsert?.afterSubsectionTitle === sub.title && (
                    <TierFramedPhoto src={TIER_MEDIA[tierKey].midInsert.photo} />
                  )}
                  </Fragment>
                ))}
              </div>
            )}
          </section>
        ))}

        {tier.plans && (
          <section>
            <h2 className="font-display text-2xl font-semibold text-[var(--color-paper)] md:text-3xl">
              Investment
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {tier.plans.map((plan) => (
                <div
                  key={plan.key}
                  className="flex flex-col rounded-sm border border-[var(--color-gold)]/25 bg-[var(--color-onyx)]/55 px-6 py-6"
                >
                  <h3 className="font-display text-xl font-semibold text-[var(--color-paper)]">{plan.name}</h3>
                  <p className="mt-2 text-2xl font-semibold text-[var(--color-gold)]">{plan.price}</p>
                  <p className="text-sm text-[var(--color-titanium)]">{plan.priceAlt}</p>
                  <p className="mt-4 flex-1 text-base leading-relaxed text-[var(--color-titanium)]">{plan.description}</p>
                  <button
                    type="button"
                    disabled={checkoutLoading}
                    onClick={() => handleJoin(plan.key, plan.name)}
                    className="mt-6 rounded-sm bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink-on-gold)] transition-colors hover:bg-[var(--color-gold-bright)] disabled:opacity-60"
                  >
                    {checkoutLoading ? 'Redirecting...' : `Choose ${plan.name}`}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-sm border border-[var(--color-gold)]/25 bg-[var(--color-onyx)]/55 px-6 py-10 text-center md:px-10">
          <h2 className="font-display text-2xl font-semibold text-[var(--color-paper)] md:text-3xl">
            {tier.closing.title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[var(--color-titanium)] md:text-lg">
            {tier.closing.body}
          </p>

          {!tier.plans &&
            (tierKey === 'origins' ? (
              <Link
                to="/signup"
                className="mt-6 inline-block rounded-sm bg-[var(--color-gold)] px-6 py-3 text-sm font-medium text-[var(--color-ink-on-gold)] transition-colors hover:bg-[var(--color-gold-bright)]"
              >
                {tier.closing.cta}
              </Link>
            ) : (
              <button
                type="button"
                disabled={checkoutLoading}
                onClick={() => handleJoin(tierKey, tier.name)}
                className="mt-6 rounded-sm bg-[var(--color-gold)] px-6 py-3 text-sm font-medium text-[var(--color-ink-on-gold)] transition-colors hover:bg-[var(--color-gold-bright)] disabled:opacity-60"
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
      </div>
    </main>
  )
}
