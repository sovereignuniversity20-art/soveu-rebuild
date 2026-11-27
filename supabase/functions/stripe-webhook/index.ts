// Stripe calls this directly (not the browser), so it verifies Stripe's own
// signature instead of a Supabase JWT -- this function must be deployed with
// verify_jwt=false, and it does not trust anything in the request except
// what the signature proves came from Stripe.
//
// On a successful subscription checkout, flips the buyer's profiles.tier to
// match which plan they bought, and stores their Stripe customer ID for the
// future Customer Portal (self-serve cancel/change-plan) integration.
//
// PLAN_TIER_MAP mirrors create-checkout-session's PLAN_PRICE_MAP, going the
// other direction (plan key -> membership_tier enum value instead of -> Price
// ID). Keep both in sync by hand when new plans/prices are added.
import Stripe from 'npm:stripe@17.4.0'
import { createClient } from 'jsr:@supabase/supabase-js@2'

const PLAN_TIER_MAP: Record<string, string> = {
  rooted: 'rooted_collective',
  vanguard_virtual: 'vanguard',
  vanguard_stl: 'vanguard',
}

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
  apiVersion: '2024-12-18.acacia',
})

// Service role client: this function runs with no signed-in user (Stripe is
// the caller), so it must bypass RLS to update someone else's profiles row.
// Never expose SUPABASE_SERVICE_ROLE_KEY to the frontend -- it only lives
// here, as a Supabase-managed Edge Function env var, never in client code.
const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

Deno.serve(async (req: Request) => {
  const signature = req.headers.get('stripe-signature')
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')

  if (!signature || !webhookSecret) {
    return new Response('Missing signature or webhook secret', { status: 400 })
  }

  const body = await req.text()

  let event: Stripe.Event
  try {
    // constructEventAsync (not the sync constructEvent) because Deno's
    // SubtleCrypto-based verification is async -- the sync version throws
    // here under the Edge Function runtime.
    event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret)
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return new Response('Invalid signature', { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const userId = session.client_reference_id
    const planKey = session.metadata?.plan_key
    const tier = planKey ? PLAN_TIER_MAP[planKey] : undefined

    if (!userId || !tier) {
      console.error('checkout.session.completed missing client_reference_id or a mapped plan_key', {
        userId,
        planKey,
      })
      // Stripe still gets a 200 -- a malformed/unexpected session isn't a
      // delivery failure Stripe should retry, it's a bug to go fix.
      return new Response(JSON.stringify({ received: true }), { status: 200 })
    }

    const { error } = await supabaseAdmin
      .from('profiles')
      .update({
        tier,
        stripe_customer_id: session.customer as string,
      })
      .eq('id', userId)

    if (error) {
      console.error('Failed to update profile tier after checkout:', error)
      // Non-2xx so Stripe retries this delivery -- a DB hiccup is worth
      // retrying, unlike the "missing data" case above.
      return new Response('Database update failed', { status: 500 })
    }
  }

  return new Response(JSON.stringify({ received: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
})
