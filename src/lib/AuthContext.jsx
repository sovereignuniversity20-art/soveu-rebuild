import { createContext, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from './supabase'

const AuthContext = createContext(undefined)

/**
 * Single source of truth for "who's signed in and what's their profile."
 * Wraps the whole app (see App.jsx) so any component can call useAuth()
 * instead of each one independently subscribing to Supabase's auth state.
 *
 * Holds two things, kept deliberately separate:
 * - `session` / `user`: from Supabase Auth itself (auth.users) -- identity,
 *   email, whether they're signed in at all.
 * - `profile`: our own `profiles` row (tier, is_admin, display_name) --
 *   app-specific data auth.users doesn't know about. Fetched separately
 *   since Supabase Auth has no idea this table exists.
 */
function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  // Plays the auth->hub transition video once, right after a real sign-in
  // (added 2026-11-27). Deliberately keyed off the 'SIGNED_IN' event only --
  // not 'INITIAL_SESSION' (a page refresh with a persisted session, which
  // shouldn't replay the transition) and not 'PASSWORD_RECOVERY' (landing
  // from a reset-password email link also establishes a session, but that's
  // a password reset in progress, not "entering the hub").
  const [playAuthTransition, setPlayAuthTransition] = useState(false)

  async function fetchProfile(userId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (error) {
      // Not fatal to the whole app -- the user is still signed in even if
      // the profile fetch hiccups (network blip, RLS edge case). Logged,
      // not thrown, so a transient failure here doesn't take down the UI.
      console.error('Failed to fetch profile:', error.message)
      setProfile(null)
      return
    }
    setProfile(data)
  }

  useEffect(() => {
    let active = true

    // Get whatever session already exists (e.g. page refresh with a
    // persisted session) before subscribing to future changes, so there's
    // no gap where the app briefly thinks nobody's signed in.
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return
      setSession(session)
      if (session?.user) fetchProfile(session.user.id)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session)
      if (session?.user) {
        fetchProfile(session.user.id)
      } else {
        setProfile(null)
      }
      if (event === 'SIGNED_IN') {
        setPlayAuthTransition(true)
      }
      if (event === 'PASSWORD_RECOVERY') {
        // Deliberately rewrites the URL to a clean route rather than trying
        // to read anything further out of it: by the time this event fires,
        // Supabase's client has already parsed whatever recovery token the
        // email link carried (hash fragment or PKCE "?code=", depending on
        // this project's flow config) and holds the resulting session
        // in memory -- the URL itself is spent. Rewriting it is what avoids
        // the HashRouter collision flagged in the plan doc, rather than
        // trying to make two different consumers of the hash coexist (the
        // same fix already used once for Hero.jsx's old "#tiers" anchor).
        navigate('/reset-password', { replace: true })
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    loading,
    isAdmin: profile?.is_admin ?? false,
    tier: profile?.tier ?? null,
    signUp: (email, password, displayName) =>
      supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName } },
      }),
    signIn: (email, password) =>
      supabase.auth.signInWithPassword({ email, password }),
    // Google OAuth, added 2026-11-24 per Hero's request. redirectTo must
    // include the deploy base path (import.meta.env.BASE_URL, e.g.
    // "/soveu-rebuild/") or Google/Supabase would redirect back to the bare
    // domain root, which 404s once this is deployed under a subpath (GitHub
    // Pages) -- same class of base-path bug already hit once with
    // BrowserRouter (see App.jsx). Supabase's JS client defaults to the PKCE
    // flow for OAuth, which returns a "?code=" query param on redirect, not
    // a URL hash fragment -- confirmed safe against HashRouter's own use of
    // the hash for routing (the collision class that broke Hero.jsx's old
    // "#tiers" anchor link does not apply here).
    signInWithGoogle: () =>
      supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}` },
      }),
    signOut: () => supabase.auth.signOut(),
    playAuthTransition,
    setPlayAuthTransition,
    // Password recovery (added 2026-11-27). redirectTo is deliberately the
    // bare deploy base path, NOT "#/reset-password" -- appending our own
    // route path ahead of Supabase's own recovery-token hash would create
    // exactly the kind of double-hash collision already flagged as a risk
    // in the plan doc (the same class of bug that broke Hero.jsx's old
    // "#tiers" anchor against HashRouter). Instead, the 'PASSWORD_RECOVERY'
    // handler above does the routing, after Supabase's client has already
    // consumed the token from wherever it landed.
    requestPasswordReset: (email) =>
      supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
      }),
    updatePassword: (newPassword) => supabase.auth.updateUser({ password: newPassword }),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

function useAuth() {
  const ctx = useContext(AuthContext)
  if (ctx === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}

export { AuthProvider, useAuth }
