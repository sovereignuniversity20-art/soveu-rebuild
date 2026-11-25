import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import AuthLayout from './AuthLayout'
import GoogleButton from './GoogleButton'

export default function SignUp() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [confirmSent, setConfirmSent] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    const { data, error } = await signUp(email, password, displayName)
    setSubmitting(false)
    if (error) {
      setError(error.message)
      return
    }
    // Supabase's default project setting requires email confirmation before
    // a session exists -- data.session is null in that case even though the
    // signup itself succeeded. Show a clear "check your inbox" state rather
    // than silently redirecting into a logged-out app.
    if (!data.session) {
      setConfirmSent(true)
      return
    }
    navigate('/')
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
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-sm bg-[var(--color-gold)] py-3 text-sm font-medium tracking-wide text-[var(--color-onyx)] transition-colors hover:bg-[var(--color-gold-bright)] disabled:opacity-50"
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

function Field({ label, value, onChange, type = 'text', ...rest }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase tracking-wide text-[var(--color-titanium)]">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-sm border border-[var(--color-titanium)]/30 bg-[var(--color-onyx)] px-3 py-2 text-sm text-[var(--color-paper)] outline-none focus:border-[var(--color-gold)]"
        {...rest}
      />
    </label>
  )
}

export { Field }
