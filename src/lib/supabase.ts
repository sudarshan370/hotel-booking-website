import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Read configuration strictly from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || (typeof process !== 'undefined' ? process.env.VITE_SUPABASE_URL : '');
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || (typeof process !== 'undefined' ? process.env.VITE_SUPABASE_ANON_KEY : '');

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl.trim().startsWith('http') && 
  supabaseAnonKey.trim().length > 10
);

let client: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  try {
    client = createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: false, // We use local admin auth as requested
      },
    });
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
    client = null;
  }
} else {
  console.warn(
    'Supabase configuration missing or incomplete. ' +
    'Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables. ' +
    'The app will operate using local persistence fallback until Supabase credentials are provided.'
  );
}

export const supabase = client;

export function getSupabaseCredentialsStatus() {
  return {
    isConfigured: isSupabaseConfigured,
    url: supabaseUrl ? `${supabaseUrl.substring(0, 15)}...` : 'Missing',
    hasKey: Boolean(supabaseAnonKey && supabaseAnonKey.length > 5),
  };
}
