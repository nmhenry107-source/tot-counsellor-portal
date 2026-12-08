import { createClient } from '@supabase/supabase-js'

const supabaseUrl     = import.meta.env.VITE_SUPABASE_URL     || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

const hasSupabase = supabaseUrl && !supabaseUrl.includes('placeholder') && supabaseAnonKey

// IS_MOCK = true  → portal shows demo/mock data (schools, referrals, etc.)
// IS_MOCK = false → portal shows real Supabase data
// NOTE: The Supabase client is ALWAYS created when credentials are available so
//       that real user authentication works even when IS_MOCK=true.
export const IS_MOCK =
  import.meta.env.VITE_IS_MOCK === 'true' ||
  !hasSupabase

// Always create the real client if credentials exist — auth is never mocked.
export const supabase = hasSupabase
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
