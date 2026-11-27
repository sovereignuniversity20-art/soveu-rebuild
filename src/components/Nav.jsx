import { useEffect, useState } from 'react'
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
export default function Nav() {
  const { user, profile, loading, signOut } = useAuth()
  const navigate = useNavigate()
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

  return (
    <header className="relative z-50 px-6 py-6">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="text-sm font-medium tracking-[0.08em] text-[var(--color-paper)]"
        >
          SOVEREIGN UNIVERSITY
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

      {/* Dropdown panel. Philosophy link added 2026-11-23 alongside the new
          page; account state added 2026-11-24 alongside Supabase Auth (step
          4) — while `loading` is true (initial session check on page load)
          nothing account-related renders, avoiding a signed-out flash for
          someone who's actually signed in with a persisted session. The
          rest of the ordinary nav shell (Classroom/Library/Arcade/Union)
          still lands in step 3 of the build order. */}
      <nav
        className={`absolute right-6 top-20 z-50 flex w-56 flex-col gap-1 rounded-sm border border-[var(--color-onyx-2)] bg-[var(--color-onyx)] p-4 text-sm shadow-[0_20px_60px_rgba(0,0,0,0.6)] transition-all duration-150 ${
          open ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'
        }`}
      >
        <Link
          to="/philosophy"
          onClick={() => setOpen(false)}
          className="rounded-sm px-2 py-2 text-[var(--color-titanium)] transition-colors hover:text-[var(--color-gold)]"
        >
          Philosophy
        </Link>
        {/* Classroom added 2026-11-27 alongside the real Classroom Doors
            port -- doors themselves are publicly browsable (see RLS), so
            this link shows regardless of sign-in state. The rest of the
            ordinary nav shell (Library/Arcade/Bookstore/Union) still lands
            in step 3 of the build order. */}
        <Link
          to="/classroom"
          onClick={() => setOpen(false)}
          className="rounded-sm px-2 py-2 text-[var(--color-titanium)] transition-colors hover:text-[var(--color-gold)]"
        >
          Classroom
        </Link>

        {!loading && (
          <>
            {user ? (
              <>
                {/* Hub link added 2026-11-27 alongside the post-login hub --
                    lets a signed-in visitor who lands on "/" (the marketing
                    homepage stays public/unbranched per design) get back to
                    their hub without logging out and back in. */}
                <Link
                  to="/hub"
                  onClick={() => setOpen(false)}
                  className="rounded-sm px-2 py-2 text-[var(--color-titanium)] transition-colors hover:text-[var(--color-gold)]"
                >
                  Your Hub
                </Link>
                <span className="px-2 py-2 text-[var(--color-titanium)]">
                  {profile?.display_name || user.email}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded-sm px-2 py-2 text-left text-[var(--color-titanium)] transition-colors hover:text-[var(--color-gold)]"
                >
                  Log out
                </button>
              </>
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
                  className="mt-1 rounded-sm bg-[var(--color-gold)] px-2 py-2 text-center font-medium text-[var(--color-onyx)] transition-colors hover:bg-[var(--color-gold-bright)]"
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
