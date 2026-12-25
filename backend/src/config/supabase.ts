import { createClient, SupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || 'https://mock.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'mock-service-key';
const isMock = supabaseUrl.includes('mock.supabase.co');

if (isMock) {
  console.warn('⚠️ [Backend] Using Fallback Supabase credentials. Authentication & real DB queries will run in Mock/Demo Mode.');
}

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

export const isSupabaseConfigured = () => !isMock;
