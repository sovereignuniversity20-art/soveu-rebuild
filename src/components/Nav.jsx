import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'

export default function Nav() {
  const { user, profile, loading, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  return (
    <header className="px-6 py-6">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <Link
          to="/"
          className="text-sm font-medium tracking-[0.08em] text-[var(--color-paper)]"
        >
          SOVEREIGN UNIVERSITY
        </Link>
        {/* Philosophy link added 2026-11-23 alongside the new page. The rest
            of the ordinary nav shell (Classroom/Library/Arcade/Union) still
            lands in step 3 of the build order, structured so v2's campus
            navigation can later replace how you get to these sections
            without restructuring the sections themselves.
            Account state added 2026-11-24 alongside Supabase Auth (step 4):
            while `loading` is true (initial session check on page load)
            nothing account-related renders, avoiding a signed-out flash
            for someone who's actually signed in with a persisted session. */}
        <nav className="flex items-center gap-6 text-sm">
          <Link
            to="/philosophy"
            className="text-[var(--color-titanium)] transition-colors hover:text-[var(--color-gold)]"
          >
            Philosophy
          </Link>
          {!loading && (
            <>
              {user ? (
                <div className="flex items-center gap-4">
                  <span className="text-[var(--color-titanium)]">
                    {profile?.display_name || user.email}
                  </span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="text-[var(--color-titanium)] transition-colors hover:text-[var(--color-gold)]"
                  >
                    Log out
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <Link
                    to="/login"
                    className="text-[var(--color-titanium)] transition-colors hover:text-[var(--color-gold)]"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    className="rounded-sm bg-[var(--color-gold)] px-4 py-1.5 font-medium text-[var(--color-onyx)] transition-colors hover:bg-[var(--color-gold-bright)]"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
