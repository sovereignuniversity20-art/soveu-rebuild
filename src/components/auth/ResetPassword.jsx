import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import AuthLayout from './AuthLayout'
import { Field } from './SignUp'

/**
 * Reached only via AuthContext's 'PASSWORD_RECOVERY' handler, which
 * redirects here once Supabase's client has already established a
 * recovery session from the emailed link -- this page never reads a token
 * out of the URL itself, it just calls updateUser() against the session
 * that's already there.
 */
export default function ResetPassword() {
  const { updatePassword } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (password !== confirmPassword) {
      setError("Passwords don't match.")
      return
    }
    setSubmitting(true)
    const { error } = await updatePassword(password)
    setSubmitting(false)
    if (error) {
      setError(error.message)
      return
    }
    setDone(true)
  }

  if (done) {
    return (
      <AuthLayout title="Password updated">
        <p className="text-sm text-[var(--color-titanium)]">Your password has been changed.</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-6 w-full rounded-sm bg-[var(--color-gold)] py-3 text-sm font-medium tracking-wide text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]"
        >
          Continue
        </button>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Set a new password">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field
          label="New password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          required
          minLength={8}
        />
        <Field
          label="Confirm new password"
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
          {submitting ? 'Updating...' : 'Update password'}
        </button>
      </form>
    </AuthLayout>
  )
}
