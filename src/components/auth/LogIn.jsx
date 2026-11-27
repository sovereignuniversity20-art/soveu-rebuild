import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import AuthLayout from './AuthLayout'
import { Field } from './SignUp'
import GoogleButton from './GoogleButton'

export default function LogIn() {
  const { signIn, setPlayAuthTransition } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    const { error } = await signIn(email, password)
    setSubmitting(false)
    if (error) {
      setError(error.message)
      return
    }
    // Triggered explicitly here, right where a real login just succeeded
    // (changed 2026-11-27 -- was keyed off the global 'SIGNED_IN' auth
    // event, which also fires on tab refocus/token refresh and was replaying
    // the transition on every reload). No navigate() needed either way --
    // AuthTransitionOverlay (mounted in App.jsx) owns the redirect to /hub
    // once the transition plays.
    setPlayAuthTransition(true)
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
          className="w-full rounded-sm bg-[var(--color-gold)] py-3 text-sm font-medium tracking-wide text-[var(--color-onyx)] transition-colors hover:bg-[var(--color-gold-bright)] disabled:opacity-50"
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
