import { supabase } from './supabase'

// Plans that actually have a Stripe test-mode price configured yet (kept in
// sync by hand with the Edge Function's own PLAN_PRICE_MAP -- the Edge
// Function is the source of truth/security boundary, this is only used to
// decide whether TierPage shows a real "buy" button or a "coming soon"
// message). Add a plan key here only once create-checkout-session/index.ts
// also has its Price ID.
export const LIVE_PLAN_KEYS = new Set(['rooted', 'vanguard_virtual'])

/**
 * Starts a Stripe Checkout session for the given plan and redirects the
 * browser to it. Throws if the user isn't signed in or the request fails --
 * callers show that as an inline message rather than crashing the page.
 */
export async function startCheckout(planKey) {
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    throw new Error('not_signed_in')
  }

  const base = `${window.location.origin}${import.meta.env.BASE_URL}`
  const { data, error } = await supabase.functions.invoke('create-checkout-session', {
    body: {
      planKey,
      // No dedicated post-checkout page yet -- sends them home with a query
      // flag. Worth a proper "you're in" confirmation screen later, but
      // that's a separate, smaller follow-up, not a blocker for testing the
      // payment flow itself.
      successUrl: `${base}#/?checkout=success`,
      cancelUrl: `${window.location.href}`,
    },
  })

  if (error || !data?.url) {
    throw new Error('checkout_failed')
  }

  window.location.href = data.url
}
