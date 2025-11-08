import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://pilctekukrluxbtndnwf.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpbGN0ZWt1a3JsdXhidG5kbndmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyODQzMzQsImV4cCI6MjA3Nzg2MDMzNH0.Grn3L9cfZuwPFfsSl_eODAXt9_7jBpD3zq5ZSezEXV8"

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})
