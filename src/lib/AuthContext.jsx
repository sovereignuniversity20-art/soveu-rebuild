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
  // Plays the auth->hub transition video. First built (2026-11-27) keyed off
  // the 'SIGNED_IN' auth event, on the reasoning that it's distinct from
  // 'INITIAL_SESSION' (page refresh) and 'PASSWORD_RECOVERY'. That reasoning
  // held for the event *names*, but not for Supabase's actual firing
  // behavior: 'SIGNED_IN' is documented to fire again on things like tab
  // refocus and token refresh, not only on a fresh credential-based sign-in
  // -- which is exactly why Hero saw it replay "on every reload" rather than
  // only at signup/login. Fixed the same day by dropping the global listener
  // trigger entirely and instead calling `setPlayAuthTransition(true)`
  // directly from SignUp.jsx/LogIn.jsx's own submit handlers, right where a
  // real, human-initiated sign-in or signup actually succeeds -- no event
  // name is trustworthy enough on its own to stand in for "a person just
  // typed their password and hit submit."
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

  // Consumes the shared 'soveu_auth_transition_pending' sessionStorage
  // marker and starts the transition. Pulled out 2026-11-28 (same-day
  // follow-up to the hub-flash bug below) so both places that can observe a
  // freshly-returned Google session call the exact same check -- removeItem
  // makes a second call a guaranteed no-op, so calling it from both places
  // is safe.
  //
  // Renamed from consumePendingOAuthTransition 2026-11-28 (round 6) and
  // widened to cover ALL sign-in paths, not just Google's. Hero's direct "the
  // header 'SoveU Hub' shows before explosion vid" turned out to be the same
  // bug class as the original hub-flash fix below, just via a different
  // door: LogIn.jsx used to call setPlayAuthTransition(true) itself, AFTER
  // `await signIn(...)` resolved -- but Supabase's onAuthStateChange 'SIGNED_IN'
  // listener (which sets `session`, making Nav switch to "SoveU Hub") fires
  // as its own, separate callback that can land in an earlier React commit
  // than LogIn.jsx's own post-await continuation. That gap let Nav's header
  // text paint signed-in before the overlay existed to cover it -- the exact
  // same class of race as the OAuth case, just between two different async
  // callbacks instead of two different getSession()/onAuthStateChange call
  // sites. Fix is the same pattern already proven for Google: set a marker
  // *synchronously*, before the async call that can trigger SIGNED_IN, so
  // whichever fires first (the listener, or the call site's own
  // post-success code) finds it and flips `playAuthTransition` in lockstep
  // with `session` rather than a beat later. LogIn.jsx/SignUp.jsx now set
  // this same marker synchronously before calling signIn/signUp, instead of
  // calling setPlayAuthTransition(true) directly after.
  function consumePendingAuthTransition() {
    if (sessionStorage.getItem('soveu_auth_transition_pending')) {
      sessionStorage.removeItem('soveu_auth_transition_pending')
      setPlayAuthTransition(true)
    }
  }

  useEffect(() => {
    let active = true

    // Get whatever session already exists (e.g. page refresh with a
    // persisted session) before subscribing to future changes, so there's
    // no gap where the app briefly thinks nobody's signed in.
    //
    // Also checks the pending-OAuth marker here, not only in
    // onAuthStateChange below (2026-11-28, Hero's direct "the soveu hub now
    // shows really briefly before the login explosion vid"): when Google
    // redirects back to this page, Supabase's client exchanges the URL's
    // "?code=" for a session as part of its own init, before this effect
    // even runs -- so THIS getSession() call, not the SIGNED_IN listener
    // below, is what actually resolves that session first, on a fresh page
    // load. It was setting `session` (and so `user`) truthy with no
    // transition triggered yet, so "/" briefly rendered the real Hub
    // (HomeOrHub in App.jsx) before onAuthStateChange's own SIGNED_IN check
    // caught up a beat later and finally covered it with the overlay.
    // Checking the marker right here closes that gap: `session` and
    // `playAuthTransition` now both become true in the same batch, so the
    // overlay is already covering the screen on the very first render where
    // Hub would otherwise have appeared.
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return
      setSession(session)
      if (session?.user) {
        fetchProfile(session.user.id)
        consumePendingAuthTransition()
      }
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
      // Google OAuth is the one sign-in path that can't call
      // setPlayAuthTransition() directly from a submit handler the way
      // LogIn.jsx/SignUp.jsx do -- it leaves the app entirely (full-page
      // redirect to Google) and comes back as a fresh page load, not an
      // in-app event. GoogleButton.jsx sets this sessionStorage marker right
      // before redirecting; checking for it here (rather than just trusting
      // 'SIGNED_IN' on its own, which is the bug being fixed) narrows this
      // back down to "a tab that just returned from a real Google consent
      // screen," not any other reason this event can fire. Kept alongside
      // the same check in getSession() above as a safety net, in case the
      // exchange is still in flight when that first call resolves (the
      // marker is still unclaimed, so whichever of the two call sites sees
      // it first is the one that fires -- never both).
      if (event === 'SIGNED_IN') {
        consumePendingAuthTransition()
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
    isStaff: !!(profile?.is_admin || profile?.is_moderator),
    tier: profile?.tier ?? null,
    // Vault saving is for The Rooted Collective and The Vanguard (Hero,
    // 2026-12-02: no vault data for the free tier). The database enforces
    // the same rule (private.can_save_to_vault); this just lets the page
    // say so instead of failing.
    canSaveToVault:
      !!session?.user && (profile?.is_admin === true || ['rooted_collective', 'vanguard'].includes(profile?.tier)),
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
    consumePendingAuthTransition,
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
