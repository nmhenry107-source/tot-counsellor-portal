import { createClient } from '@supabase/supabase-js'

const supabaseUrl     = import.meta.env.VITE_SUPABASE_URL     || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

// IS_MOCK = true  → app runs on local mock data (demo / development)
// IS_MOCK = false → app connects to real Supabase project (production)
export const IS_MOCK = !supabaseUrl || supabaseUrl.includes('placeholder')

export const supabase = IS_MOCK
  ? null   // never called when IS_MOCK — all data comes from mockData.js
  : createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
