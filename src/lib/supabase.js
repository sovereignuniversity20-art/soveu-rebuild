import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabaseKey) {
  // Fails loudly at startup rather than letting every auth call silently
  // 404/401 later -- a missing .env is the single most likely reason this
  // breaks for a future contributor (or Hero on a fresh clone), so the
  // error should point straight at the cause.
  throw new Error(
    'Missing Supabase env vars. Copy .env.example to .env and fill in ' +
      'VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY from the ' +
      'Supabase dashboard (Project Settings > API).'
  )
}

export const supabase = createClient(supabaseUrl, supabaseKey)
