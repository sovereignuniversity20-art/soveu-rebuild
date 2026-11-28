import { useAuth } from '../../lib/AuthContext'

/**
 * "Continue with Google" -- shared between SignUp and LogIn since OAuth
 * doesn't distinguish the two the way email/password does (Supabase creates
 * the account on first Google sign-in automatically, via the same
 * handle_new_user trigger as email signup, so one button covers both).
 */
export default function GoogleButton() {
  const { signInWithGoogle } = useAuth()
  return (
    <button
      type="button"
      onClick={() => {
        // Marker read back by AuthContext's 'SIGNED_IN' handler once this
        // tab returns from Google -- see that comment for why this is
        // needed instead of just trusting the event on its own. Renamed
        // 2026-11-28 (round 6) from 'soveu_oauth_pending': the same marker
        // mechanism now also covers plain email/password login (see
        // LogIn.jsx), so the key name no longer says "oauth" specifically.
        sessionStorage.setItem('soveu_auth_transition_pending', '1')
        signInWithGoogle()
      }}
      className="flex w-full items-center justify-center gap-3 rounded-sm border border-[var(--color-titanium)]/30 bg-[var(--color-onyx)] py-3 text-sm font-medium text-[var(--color-paper)] transition-colors hover:border-[var(--color-gold)]/50"
    >
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"
        />
        <path
          fill="#34A853"
          d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.26c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
        />
        <path
          fill="#FBBC05"
          d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
        />
        <path
          fill="#EA4335"
          d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
        />
      </svg>
      Continue with Google
    </button>
  )
}
