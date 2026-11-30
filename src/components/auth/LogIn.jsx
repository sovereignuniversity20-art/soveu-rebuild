import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import AuthLayout from './AuthLayout'
import { Field } from './SignUp'
import GoogleButton from './GoogleButton'

export default function LogIn() {
  const { signIn, consumePendingAuthTransition } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    // Marker set *before* calling signIn (2026-11-28, round 6) -- not after
    // it resolves. Supabase's 'SIGNED_IN' listener (AuthContext.jsx) can fire
    // as its own callback before this function's own post-await code runs,
    // which was letting Nav's header switch to "SoveU Hub" a beat before the
    // transition overlay existed to cover it ("the header 'SoveU Hub' shows
    // before explosion vid"). Setting this marker synchronously, up front,
    // means whichever fires first -- the listener, or this function's own
    // success branch below -- finds it and starts the transition in lockstep
    // with `session` updating, same fix already proven for Google OAuth.
    sessionStorage.setItem('soveu_auth_transition_pending', '1')
    const { error } = await signIn(email, password)
    setSubmitting(false)
    if (error) {
      // Sign-in didn't actually happen -- clear the marker rather than
      // leaving it to fire on some unrelated later sign-in in this tab.
      sessionStorage.removeItem('soveu_auth_transition_pending')
      setError(error.message)
      return
    }
    // Fallback only: normally the 'SIGNED_IN' listener above already
    // consumed the marker by the time this line runs. Idempotent either way
    // (removeItem makes a second call a no-op), so this just guarantees the
    // transition still plays even if the listener hasn't fired yet.
    consumePendingAuthTransition()
  }

  return (
    <AuthLayout title="Log in">
      <GoogleButton />
      <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-[var(--color-titanium)]/60">
        <span className="h-px flex-1 bg-[var(--color-titanium)]/20" />
        or
        <span className="h-px flex-1 bg-[var(--color-titanium)]/20" />
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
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
          autoComplete="current-password"
          required
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <div className="text-right">
          <Link to="/forgot-password" className="text-xs text-[var(--color-titanium)]/70 hover:text-[var(--color-gold)]">
            Forgot password?
          </Link>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-sm bg-[var(--color-gold)] py-3 text-sm font-medium tracking-wide text-[var(--color-ink-on-gold)] transition-colors hover:bg-[var(--color-gold-bright)] disabled:opacity-50"
        >
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-[var(--color-titanium)]">
        Need an account?{' '}
        <Link to="/signup" className="text-[var(--color-gold)] hover:underline">
          Create one
        </Link>
      </p>
    </AuthLayout>
  )
}
