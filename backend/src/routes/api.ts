import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest, authenticateToken } from '../middleware/auth.js';
import { createMeetingLimiter } from '../middleware/error.js';
import { isSupabaseConfigured, supabase } from '../config/supabase.js';

const router = Router();

// In-memory fallback meetings store for when Supabase keys aren't added
const mockMeetings: Record<string, any> = {
  'demo-room-101': {
    id: 'demo-uuid-1',
    meeting_code: 'demo-room-101',
    title: 'ConnectMeet Demo Showcase',
    host_id: '11111111-1111-1111-1111-111111111111',
    is_locked: false,
    is_active: true,
    created_at: new Date().toISOString(),
    settings: { mute_on_entry: false, disable_chat: false, disable_screen_share: false }
  }
};

/**
 * @route   GET /api/health
 * @desc    Check server status and connectivity
 */
router.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    supabaseConnected: isSupabaseConfigured(),
    uptime: process.uptime()
  });
});

/**
 * @route   POST /api/meetings/create
 * @desc    Create a new video conferencing meeting
 */
const createMeetingSchema = z.object({
  title: z.string().min(1).max(100).optional().default('Instant Meeting'),
  scheduledAt: z.string().optional(),
  settings: z.object({
    muteOnEntry: z.boolean().optional().default(false),
    disableChat: z.boolean().optional().default(false),
    disableScreenShare: z.boolean().optional().default(false)
  }).optional().default({})
});

router.post(
  '/meetings/create',
  createMeetingLimiter as any,
  authenticateToken as any,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const validation = createMeetingSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(400).json({ error: 'Invalid meeting settings', details: validation.error.errors });
        return;
      }

      const { title, scheduledAt, settings } = validation.data;
      const hostId = req.user?.id || 'anonymous';

      // Generate a user-friendly meeting code: xxx-xxxx-xxx (like Google Meet)
      const generateSegment = (len: number) =>
        Array.from({ length: len }, () => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join('');
      const meetingCode = `${generateSegment(3)}-${generateSegment(4)}-${generateSegment(3)}`;

      const newMeeting = {
        meeting_code: meetingCode,
        title,
        host_id: hostId,
        is_locked: false,
        is_active: true,
        scheduled_at: scheduledAt || null,
        created_at: new Date().toISOString(),
        settings: {
          mute_on_entry: settings.muteOnEntry,
          disable_chat: settings.disableChat,
          disable_screen_share: settings.disableScreenShare
        }
      };

      if (!isSupabaseConfigured()) {
        mockMeetings[meetingCode] = { id: `mock-${Date.now()}`, ...newMeeting };
        res.status(201).json({ success: true, meeting: mockMeetings[meetingCode] });
        return;
      }

      const { data, error } = await supabase
        .from('meetings')
        .insert(newMeeting)
        .select()
        .single();

      if (error) {
        console.error('Database insertion failed:', error.message);
        res.status(500).json({ error: 'Failed to create meeting in Supabase database' });
        return;
      }

      res.status(201).json({ success: true, meeting: data });
    } catch (error: any) {
      res.status(500).json({ error: 'Server error while creating meeting', details: error.message });
    }
  }
);

/**
 * @route   GET /api/meetings/:code
 * @desc    Validate and fetch details of a meeting by code before joining
 */
router.get('/meetings/:code', async (req: Request, res: Response): Promise<void> => {
  try {
    const { code } = req.params;

    if (!isSupabaseConfigured() || mockMeetings[code]) {
      const room = mockMeetings[code];
      if (!room) {
        res.status(404).json({ error: 'Meeting room not found or has expired' });
        return;
      }
      res.json({ success: true, meeting: room });
      return;
    }

    const { data, error } = await supabase
      .from('meetings')
      .select('*, host:users(id, full_name, avatar_url)')
      .eq('meeting_code', code)
      .eq('is_active', true)
      .single();

    if (error || !data) {
      res.status(404).json({ error: 'Meeting room not found or has ended' });
      return;
    }

    res.json({ success: true, meeting: data });
  } catch (error: any) {
    res.status(500).json({ error: 'Server error while checking room status' });
  }
});

/**
 * @route   GET /api/meetings/history/user
 * @desc    Retrieve historical meetings for the logged-in user
 */
router.get('/meetings/history/user', authenticateToken as any, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!isSupabaseConfigured()) {
      res.json({
        success: true,
        history: [
          {
            id: 'hist-1',
            meeting_title: 'Weekly Standup & Sync',
            meeting_code: 'abc-defg-hij',
            duration_seconds: 2430,
            role: 'Host',
            participated_at: new Date(Date.now() - 86400000).toISOString()
          },
          {
            id: 'hist-2',
            meeting_title: 'Design System Review',
            meeting_code: 'klm-nopq-rst',
            duration_seconds: 3600,
            role: 'Participant',
            participated_at: new Date(Date.now() - 172800000).toISOString()
          }
        ]
      });
      return;
    }

    const { data, error } = await supabase
      .from('meeting_history')
      .select('*')
      .eq('user_id', userId)
      .order('participated_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to fetch meeting history' });
      return;
    }

    res.json({ success: true, history: data || [] });
  } catch (err: any) {
    res.status(500).json({ error: 'Internal error loading history' });
  }
});

export default router;
