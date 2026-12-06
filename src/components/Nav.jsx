import { useEffect, useState } from 'react'
import { isBuildingPath, useBlackFade } from '../lib/BlackFadeContext'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'

/**
 * Rebuilt 2026-11-25 as a hamburger menu, per Hero's direct request ("make
 * a hamburger menu on the top right of screen for all of the pages"). The
 * wordmark stays visible top-left on every page; everything else (page
 * links, account state) now lives behind a single top-right trigger rather
 * than a flat inline row, since the nav list is only going to grow as the
 * real nav shell (Classroom/Library/Arcade/Union, build order step 3) comes
 * in. A full-screen transparent backdrop closes the menu on an outside
 * click, same pattern as a standard dropdown.
 */
function ComingSoonItem({ label }) {
  return (
    <span aria-disabled="true" className="flex items-baseline justify-between rounded-sm px-2 py-2 text-[var(--color-titanium)]/50">
      {label}
      <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--color-gold)]/60">Coming soon</span>
    </span>
  )
}

export default function Nav() {
  const { user, profile, loading, signOut } = useAuth()
  const navigate = useNavigate()
  const { fadeThrough } = useBlackFade()
  const [open, setOpen] = useState(false)
  const location = useLocation()

  // Belt-and-suspenders close on any route change, not just a click on one
  // of the menu's own links (covers back/forward nav and the "Begin your
  // path" scrollIntoView button, which doesn't go through a Link).
  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  async function handleSignOut() {
    setOpen(false)
    await signOut()
    navigate('/')
  }

  // "Paths" menu item (2026-11-27, logged-out only): scrolls to the tier
  // comparison section (#tiers in TierPreview.jsx), same target as Hero.jsx's
  // own "Begin your path" button. From "/" itself this is a direct
  // scrollIntoView; from anywhere else, navigate home first and let Home.jsx's
  // own effect finish the scroll once it's actually mounted (see that file).
  function handlePathsClick() {
    setOpen(false)
    if (location.pathname === '/') {
      document.getElementById('tiers')?.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/', { state: { scrollToTiers: true } })
    }
  }

  return (
    <header className="relative z-50 px-6 py-6">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <Link
          to="/"
          onClick={(e) => {
            setOpen(false)
            // back to campus from a building: ease to black first (2026-12-05)
            if (isBuildingPath(location.pathname) && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) {
              e.preventDefault()
              fadeThrough(() => navigate('/'))
            }
          }}
          className="text-sm font-medium tracking-[0.08em] text-[var(--color-paper)]"
        >
          {user ? 'SoveU Campus' : 'SOVEREIGN UNIVERSITY'}
        </Link>

        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="relative z-50 flex h-9 w-9 flex-col items-center justify-center gap-[5px]"
        >
          <span
            className={`h-px w-6 bg-[var(--color-paper)] transition-transform duration-200 ${
              open ? 'translate-y-[6px] rotate-45' : ''
            }`}
          />
          <span
            className={`h-px w-6 bg-[var(--color-paper)] transition-opacity duration-200 ${
              open ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <span
            className={`h-px w-6 bg-[var(--color-paper)] transition-transform duration-200 ${
              open ? '-translate-y-[6px] -rotate-45' : ''
            }`}
          />
        </button>
      </div>

      {open && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 cursor-default bg-[var(--color-onyx)]/40 backdrop-blur-sm"
        />
      )}

      {/* Dropdown panel. Restructured 2026-11-27 per Hero's direct spec:
          "/" itself becomes the Hub once signed in (see App.jsx's
          HomeOrHub), so a dedicated Hub link no longer belongs in this
          menu at all -- the wordmark covers it. Philosophy and Paths are
          marketing-site links, so they hide entirely once signed in, same
          reasoning. Signed in, the name/email now leads the menu (above
          Classroom), not trailing after it. Library/Arcade/Bookstore join
          this list as their own pages ship (Hero's call this round:
          Classroom-only for now, not placeholder "coming soon" entries) --
          see the project plan doc. While `loading` is true (initial session
          check on page load) nothing account-state-dependent renders,
          avoiding a signed-out flash for someone who's actually signed in
          with a persisted session -- same as before. */}
      <nav
        className={`absolute right-6 top-20 z-50 flex w-56 flex-col gap-1 rounded-sm border border-[var(--color-onyx-2)] bg-[var(--color-onyx)] p-4 text-sm shadow-[0_20px_60px_rgba(0,0,0,0.6)] transition-all duration-150 ${
          open ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'
        }`}
      >
        {!loading && user && (
          <span className="mb-1 truncate rounded-sm px-2 py-2 text-[var(--color-paper)]">
            {profile?.display_name || user.email}
          </span>
        )}

        {!(!loading && user) && (
          <>
            <Link
              to="/philosophy"
              onClick={() => setOpen(false)}
              className="rounded-sm px-2 py-2 text-[var(--color-titanium)] transition-colors hover:text-[var(--color-gold)]"
            >
              Philosophy
            </Link>
            <button
              type="button"
              onClick={handlePathsClick}
              className="rounded-sm px-2 py-2 text-left text-[var(--color-titanium)] transition-colors hover:text-[var(--color-gold)]"
            >
              Paths
            </button>
          </>
        )}

        {/* Classrooms: visitors only since 2026-12-05 (Hero: take it out of
            the menu for subscribers "to see how it feels having to navigate
            thru the campus page only"). Signed in, the campus map is the way
            in. The doors stay publicly browsable (see RLS). */}
        {!loading && !user && (
          <Link
            to="/classroom"
            onClick={() => setOpen(false)}
            className="rounded-sm px-2 py-2 text-[var(--color-titanium)] transition-colors hover:text-[var(--color-gold)]"
          >
            Classrooms
          </Link>
        )}

        {/* Library, Bookstore, Arcade for visitors (2026-12-02, Hero: "add
            the arcade, bookstore and library to the logged out hamburger
            menu"). Same order as the Hub constellation. Visitors can open
            the Arcade to preview it; playing needs a free account (see
            ArcadePage). Library and Bookstore have no pages yet, so they
            show as "Coming soon", same as their Hub tiles. Signed in, the
            Hub covers all four. */}
        {!loading && !user && (
          <>
            <ComingSoonItem label="Library" />
            <ComingSoonItem label="Bookstore" />
            <Link
              to="/arcade"
              onClick={() => setOpen(false)}
              className="rounded-sm px-2 py-2 text-[var(--color-titanium)] transition-colors hover:text-[var(--color-gold)]"
            >
              Arcade
            </Link>
          </>
        )}

        {/* My Vault (2026-11-30, vault Phase 1): the signed-in scholar's own
            archive of reflections and activity entries. Signed-in only,
            since the vault is per-account. */}
        {!loading && user && (
          <Link
            to="/vault"
            onClick={() => setOpen(false)}
            className="rounded-sm px-2 py-2 text-[var(--color-titanium)] transition-colors hover:text-[var(--color-gold)]"
          >
            My Vault
          </Link>
        )}

        {!loading && (
          <>
            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-sm px-2 py-2 text-left text-[var(--color-titanium)] transition-colors hover:text-[var(--color-gold)]"
              >
                Log out
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-sm px-2 py-2 text-[var(--color-titanium)] transition-colors hover:text-[var(--color-gold)]"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setOpen(false)}
                  className="mt-1 rounded-sm bg-[var(--color-gold)] px-2 py-2 text-center font-medium text-[var(--color-ink-on-gold)] transition-colors hover:bg-[var(--color-gold-bright)]"
                >
                  Sign up
                </Link>
              </>
            )}
          </>
        )}
      </nav>
    </header>
  )
}
