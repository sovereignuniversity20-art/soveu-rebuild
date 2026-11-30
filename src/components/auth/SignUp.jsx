import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import AuthLayout from './AuthLayout'
import GoogleButton from './GoogleButton'

export default function SignUp() {
  const { signUp, consumePendingAuthTransition } = useAuth()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [confirmSent, setConfirmSent] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    // Confirm-password check added 2026-11-25 per Hero's direct request --
    // client-side only (Supabase has no concept of a second password field),
    // so this just catches typos before they ever reach signUp().
    if (password !== confirmPassword) {
      setError("Passwords don't match.")
      return
    }
    setSubmitting(true)
    // Marker set before calling signUp, same fix as LogIn.jsx (2026-11-28,
    // round 6) and for the same reason: if Supabase hands back an immediate
    // session (confirmation off), 'SIGNED_IN' can fire before this function's
    // own post-await code does. Cleared below in both the error and
    // confirmation-required branches, since neither of those should play the
    // transition.
    sessionStorage.setItem('soveu_auth_transition_pending', '1')
    const { data, error } = await signUp(email, password, displayName)
    setSubmitting(false)
    if (error) {
      sessionStorage.removeItem('soveu_auth_transition_pending')
      setError(error.message)
      return
    }
    // Supabase's default project setting requires email confirmation before
    // a session exists -- data.session is null in that case even though the
    // signup itself succeeded. Show a clear "check your inbox" state rather
    // than silently redirecting into a logged-out app.
    if (!data.session) {
      sessionStorage.removeItem('soveu_auth_transition_pending')
      setConfirmSent(true)
      return
    }
    // This only runs if Supabase handed back an immediate session (email
    // confirmation off, or already satisfied) -- the far more common path
    // for this project (confirmation required) is the early return above.
    // Fallback only, same as LogIn.jsx: normally 'SIGNED_IN' already consumed
    // the marker by the time this runs. No navigate() needed either way --
    // AuthTransitionOverlay owns the redirect to /hub once the transition
    // plays. The far more common "confirmation required" path doesn't reach
    // here at all; the transition for that account instead plays the next
    // time they actually log in after confirming, via LogIn.jsx's own
    // trigger.
    consumePendingAuthTransition()
  }

  if (confirmSent) {
    return (
      <AuthLayout title="Almost there">
        <p className="text-sm text-[var(--color-titanium)]">
          Check <span className="text-[var(--color-paper)]">{email}</span> for a
          confirmation link to finish creating your account.
        </p>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Create account" subtitle="Starts you on the free Origins tier">
      <GoogleButton />
      <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-[var(--color-titanium)]/60">
        <span className="h-px flex-1 bg-[var(--color-titanium)]/20" />
        or
        <span className="h-px flex-1 bg-[var(--color-titanium)]/20" />
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Name" value={displayName} onChange={setDisplayName} autoComplete="name" />
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          autoComplete="email"
          required
        />
        <Field
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          required
          minLength={8}
        />
        <Field
          label="Confirm password"
          type="password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          required
          minLength={8}
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-sm bg-[var(--color-gold)] py-3 text-sm font-medium tracking-wide text-[var(--color-ink-on-gold)] transition-colors hover:bg-[var(--color-gold-bright)] disabled:opacity-50"
        >
          {submitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-[var(--color-titanium)]">
        Already have an account?{' '}
        <Link to="/login" className="text-[var(--color-gold)] hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}

// Show/hide toggle added 2026-11-26 per Hero's direct request ("eyelid to
// hide or show the password") -- lives inside Field itself (rather than as a
// separate change in SignUp/LogIn) so both the password and confirm-password
// fields on both pages pick it up for free. Each Field instance keeps its own
// `visible` state; the toggle only renders for type="password" fields, and
// flips the actual input type between "password" and "text" rather than just
// changing how it looks.
function Field({ label, value, onChange, type = 'text', ...rest }) {
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword ? (visible ? 'text' : 'password') : type

  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase tracking-wide text-[var(--color-titanium)]">
        {label}
      </span>
      <div className="relative">
        <input
          type={inputType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full rounded-sm border border-[var(--color-titanium)]/30 bg-[var(--color-onyx)] px-3 py-2 text-sm text-[var(--color-paper)] outline-none focus:border-[var(--color-gold)] ${
            isPassword ? 'pr-10' : ''
          }`}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[var(--color-titanium)]/60 hover:text-[var(--color-paper)]"
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        )}
      </div>
    </label>
  )
}

function EyeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12Z" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path
        d="M3 3l18 18M10.6 5.2A10.9 10.9 0 0 1 12 5c7 0 10.5 7 10.5 7a14.6 14.6 0 0 1-3.2 4.1M6.7 6.7C3.6 8.6 1.5 12 1.5 12s3.5 7 10.5 7a9.9 9.9 0 0 0 4.1-.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14.1 14.1a3 3 0 0 1-4.2-4.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export { Field }
