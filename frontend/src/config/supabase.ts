import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Detect environment credentials or supply seamless mock fallback values
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://mock.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'mock-anon-key';

export const isMockSupabase = supabaseUrl.includes('mock.supabase.co');

if (isMockSupabase) {
  console.info('ℹ️ [ConnectMeet] Running in Standalone Demo Mode (No Supabase keys detected). Using simulated memory state.');
}

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

/**
 * Storage File Uploader utility with automatic fallback for Demo Mode
 */
export const uploadStorageFile = async (file: File, bucket = 'connectmeet-storage'): Promise<{ url: string; error?: string }> => {
  if (isMockSupabase) {
    // Return a Blob URL for instant immediate local feedback during demo evaluation
    const objectUrl = URL.createObjectURL(file);
    return { url: objectUrl };
  }

  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    const { error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (error) {
      return { url: '', error: error.message };
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return { url: data.publicUrl };
  } catch (err: any) {
    return { url: '', error: err.message || 'Upload failed' };
  }
};
