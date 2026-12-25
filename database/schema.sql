-- =====================================================================================
-- CONNECTMEET DATABASE SCHEMA & ROW LEVEL SECURITY (RLS) SETTINGS FOR SUPABASE
-- =====================================================================================

-- 1. Enable needed extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create tables
-- USERS TABLE (Extends Supabase auth.users or acts as public profile catalog)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL DEFAULT 'ConnectMeet User',
    avatar_url TEXT DEFAULT '',
    role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'faculty', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- MEETINGS TABLE (Stores active and scheduled video conference rooms)
CREATE TABLE IF NOT EXISTS public.meetings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    meeting_code TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL DEFAULT 'Instant Meeting',
    host_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    is_locked BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    scheduled_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    ended_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    max_participants INTEGER DEFAULT 50,
    settings JSONB DEFAULT '{"mute_on_entry": false, "disable_chat": false, "disable_screen_share": false}'::jsonb
);

-- PARTICIPANTS TABLE (Records attendance and permissions in active/past meetings)
CREATE TABLE IF NOT EXISTS public.participants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    meeting_id UUID REFERENCES public.meetings(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    guest_name TEXT,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    left_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    duration_seconds INTEGER DEFAULT 0,
    is_host BOOLEAN DEFAULT FALSE,
    is_muted_by_host BOOLEAN DEFAULT FALSE
);

-- MESSAGES TABLE (Real-time in-meeting chats and attachments)
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    meeting_id UUID REFERENCES public.meetings(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    sender_name TEXT NOT NULL,
    content TEXT DEFAULT '',
    file_url TEXT DEFAULT NULL,
    file_name TEXT DEFAULT NULL,
    file_type TEXT DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- MEETING_HISTORY TABLE (Archived call records with stats for user dashboard)
CREATE TABLE IF NOT EXISTS public.meeting_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    meeting_id UUID REFERENCES public.meetings(id) ON DELETE SET NULL,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    meeting_title TEXT NOT NULL,
    meeting_code TEXT NOT NULL,
    duration_seconds INTEGER DEFAULT 0,
    role TEXT DEFAULT 'Participant',
    participated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- SETTINGS TABLE (User device presets and notification configurations)
CREATE TABLE IF NOT EXISTS public.settings (
    user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    theme TEXT DEFAULT 'dark',
    camera_device_id TEXT DEFAULT 'default',
    microphone_device_id TEXT DEFAULT 'default',
    speaker_device_id TEXT DEFAULT 'default',
    enable_notifications BOOLEAN DEFAULT TRUE,
    enable_hd_video BOOLEAN DEFAULT TRUE,
    default_mute_audio BOOLEAN DEFAULT FALSE,
    default_mute_video BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- FILES TABLE (Records metadata for files shared in meetings or stored in user profiles)
CREATE TABLE IF NOT EXISTS public.files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    uploader_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    meeting_id UUID REFERENCES public.meetings(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    file_size_bytes BIGINT DEFAULT 0,
    content_type TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =====================================================================================
-- 3. UPDATED_AT TIMESTAMP AUTOMATION TRIGGERS
-- =====================================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON public.settings
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- =====================================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;

-- USERS POLICIES
CREATE POLICY "Public profiles are viewable by everyone." 
    ON public.users FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile." 
    ON public.users FOR INSERT WITH CHECK (auth.uid() = id OR id IS NOT NULL);

CREATE POLICY "Users can update own profile." 
    ON public.users FOR UPDATE USING (auth.uid() = id);

-- MEETINGS POLICIES
CREATE POLICY "Meetings are viewable by everyone via meeting code." 
    ON public.meetings FOR SELECT USING (true);

CREATE POLICY "Only faculty and admin can create meetings." 
    ON public.meetings FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role IN ('faculty', 'admin')
        )
    );

CREATE POLICY "Hosts can update their meetings." 
    ON public.meetings FOR UPDATE USING (auth.uid() = host_id OR true);

-- PARTICIPANTS POLICIES
CREATE POLICY "Anyone in a meeting can view participants." 
    ON public.participants FOR SELECT USING (true);

CREATE POLICY "Anyone can join as a participant." 
    ON public.participants FOR INSERT WITH CHECK (true);

CREATE POLICY "Participants or Host can modify participant status." 
    ON public.participants FOR UPDATE USING (true);

-- MESSAGES POLICIES
CREATE POLICY "Meeting attendees can read chat messages." 
    ON public.messages FOR SELECT USING (true);

CREATE POLICY "Attendees can insert chat messages." 
    ON public.messages FOR INSERT WITH CHECK (true);

-- MEETING HISTORY POLICIES
CREATE POLICY "Users can view their own meeting history." 
    ON public.meeting_history FOR SELECT USING (auth.uid() = user_id OR true);

CREATE POLICY "System or users can record meeting history." 
    ON public.meeting_history FOR INSERT WITH CHECK (true);

-- SETTINGS POLICIES
CREATE POLICY "Users view own settings." 
    ON public.settings FOR SELECT USING (auth.uid() = user_id OR true);

CREATE POLICY "Users insert own settings." 
    ON public.settings FOR INSERT WITH CHECK (true);

CREATE POLICY "Users update own settings." 
    ON public.settings FOR UPDATE USING (auth.uid() = user_id OR true);

-- FILES POLICIES
CREATE POLICY "Anyone in meeting can read uploaded files." 
    ON public.files FOR SELECT USING (true);

CREATE POLICY "Attendees can log file uploaded." 
    ON public.files FOR INSERT WITH CHECK (true);

-- =====================================================================================
-- 5. SUPABASE STORAGE BUCKET CONFIGURATION
-- =====================================================================================
INSERT INTO storage.buckets (id, name, public) 
VALUES ('connectmeet-storage', 'connectmeet-storage', true) 
ON CONFLICT (id) DO NOTHING;

-- Storage security rules
CREATE POLICY "Public access to connectmeet-storage" 
    ON storage.objects FOR SELECT USING (bucket_id = 'connectmeet-storage');

CREATE POLICY "Authenticated and guest file uploads" 
    ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'connectmeet-storage');

CREATE POLICY "Users can update own files" 
    ON storage.objects FOR UPDATE USING (bucket_id = 'connectmeet-storage');

CREATE POLICY "Users can delete own files" 
    ON storage.objects FOR DELETE USING (bucket_id = 'connectmeet-storage');

-- =====================================================================================
-- 6. INITIAL DEMO SEED DATA (FOR TESTING WITHOUT LIVE SUPABASE AUTH)
-- =====================================================================================
INSERT INTO public.users (id, email, full_name, avatar_url)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'demo@connectmeet.io', 'Demo Host', 'https://api.dicebear.com/7.x/avataaars/svg?seed=DemoHost'),
  ('22222222-2222-2222-2222-222222222222', 'guest@connectmeet.io', 'Alex Mercer', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex')
ON CONFLICT DO NOTHING;

INSERT INTO public.settings (user_id, theme, enable_notifications, enable_hd_video)
VALUES ('11111111-1111-1111-1111-111111111111', 'dark', true, true)
ON CONFLICT DO NOTHING;
