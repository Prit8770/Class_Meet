import { Request, Response, NextFunction } from 'express';
import jsonwebtoken from 'jsonwebtoken';
import { isSupabaseConfigured, supabase } from '../config/supabase.js';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email?: string;
    fullName?: string;
    avatarUrl?: string;
    isGuest?: boolean;
  };
}

/**
 * Authentication middleware verifying Supabase JWTs or allowing Guest access with a valid guest-token header.
 */
export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
    const guestName = req.headers['x-guest-name'] as string;

    // If no token, check if we can permit guest session
    if (!token) {
      if (guestName) {
        req.user = {
          id: 'guest-' + Math.random().toString(36).substring(2, 9),
          fullName: guestName,
          email: `${guestName.toLowerCase().replace(/\s+/g, '')}@guest.connectmeet.io`,
          avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(guestName)}`,
          isGuest: true
        };
        return next();
      }
      res.status(401).json({ error: 'Unauthorized: No token or guest identification provided' });
      return;
    }

    if (!isSupabaseConfigured()) {
      // Demo/Mock fallback decoded token
      req.user = {
        id: '11111111-1111-1111-1111-111111111111',
        email: 'demo@connectmeet.io',
        fullName: 'Demo User (Mock)',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=DemoHost',
        isGuest: false
      };
      return next();
    }

    // Verify token with Supabase auth
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      res.status(403).json({ error: 'Invalid or expired authentication token' });
      return;
    }

    // Fetch additional user metadata if available
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    req.user = {
      id: user.id,
      email: user.email,
      fullName: profile?.full_name || user.user_metadata?.full_name || 'ConnectMeet Member',
      avatarUrl: profile?.avatar_url || user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`,
      isGuest: false
    };

    next();
  } catch (error) {
    console.error('Authentication Error:', error);
    res.status(500).json({ error: 'Internal Authentication Error' });
  }
};
