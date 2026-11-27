// Creates a Stripe Checkout Session for a paid tier (Rooted or a Vanguard
// plan) and returns its URL for the frontend to redirect to.
//
// Security note: the client sends a `planKey` (e.g. "rooted",
// "vanguard_virtual"), never a raw Stripe Price ID. The actual Price ID is
// looked up from PLAN_PRICE_MAP below, server-side only -- this means a
// tampered request from the browser can at most ask for a plan that exists
// in this map, never an arbitrary price. Keep this map in sync with
// src/data/tierContent.js's `plans` (and Rooted's single price) by hand;
// there's no automated check tying the two together.
//
// Only plans with a real Stripe test-mode Price ID are listed here as of
// 2026-11-25 (Rooted, Vanguard Virtual). Vanguard St. Louis Metro and any
// yearly-billing prices aren't set up in Stripe yet -- add their Price IDs
// here once Hero creates them, same as these two.
import Stripe from 'npm:stripe@17.4.0'
import { createClient } from 'jsr:@supabase/supabase-js@2'

const PLAN_PRICE_MAP: Record<string, string> = {
  rooted: 'price_1UfeBmBWsXNZOQ5dr4Ngl3wI',
  vanguard_virtual: 'price_1UfeC6BWsXNZOQ5dCO6H4736',
}

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
  apiVersion: '2024-12-18.acacia',
})

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { planKey, successUrl, cancelUrl } = await req.json()

    const priceId = PLAN_PRICE_MAP[planKey]
    if (!priceId) {
      return new Response(
        JSON.stringify({ error: `No price configured for plan "${planKey}" yet.` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // This function requires a valid Supabase JWT (verify_jwt stays true at
    // deploy time), so the Authorization header always carries the signed-in
    // user -- read it back out with the same token to identify who's buying.
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Not signed in.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )
    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser()

    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Not signed in.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      // Lets the webhook map this session back to a profiles row without
      // us having to look up a Stripe customer first.
      client_reference_id: user.id,
      customer_email: user.email,
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: { plan_key: planKey, supabase_user_id: user.id },
    })

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('create-checkout-session error:', err)
    return new Response(JSON.stringify({ error: 'Could not start checkout.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
