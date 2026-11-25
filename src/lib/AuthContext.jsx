import { createContext, useContext, useEffect, useState } from 'react'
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
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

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
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session?.user) {
        fetchProfile(session.user.id)
      } else {
        setProfile(null)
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
