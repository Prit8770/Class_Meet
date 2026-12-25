import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isMockSupabase } from '../config/supabase';
import { User } from '../types';

// Hardcoded admin credentials — only one admin exists, no registration allowed
export const ADMIN_EMAIL = 'dabhi8770@gmail.com';
export const ADMIN_PASSWORD = 'Prit@8770';
export const ADMIN_USER: User = {
  id: 'admin-00000000-0000-0000-0000-000000000001',
  email: ADMIN_EMAIL,
  fullName: 'Pritam Dabhi (Admin)',
  avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=PritamAdmin',
  isGuest: false,
  role: 'admin'
};

export const getAdminPassword = (): string => {
  try {
    const saved = localStorage.getItem('classmeet-custom-admin-password');
    if (saved) return saved;
  } catch (e) {}
  return ADMIN_PASSWORD;
};

export const setAdminPasswordInStorage = (newPassword: string) => {
  localStorage.setItem('classmeet-custom-admin-password', newPassword);
};

export const getAdminProfile = (): User => {
  try {
    const saved = localStorage.getItem('classmeet-custom-admin-profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...ADMIN_USER, ...parsed, role: 'admin' };
    }
  } catch (e) {}
  return ADMIN_USER;
};

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isGuest: boolean;
  isAdmin: boolean;
  isFaculty: boolean;
  isStudent: boolean;
  token: string | null;
  loginWithEmail: (email: string, pass: string) => Promise<{ error?: string }>;
  signupWithEmail: (email: string, pass: string, fullName: string, role?: 'student' | 'faculty' | 'admin') => Promise<{ error?: string }>;
  loginWithGoogle: () => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  setGuestSession: (guestName: string) => void;
  updateProfile: (updates: { fullName?: string; avatarUrl?: string; email?: string }) => Promise<{ error?: string }>;
  resetPassword: (email: string) => Promise<{ error?: string; success?: boolean }>;
  changePassword: (oldPass: string, newPass: string) => Promise<{ error?: string; success?: boolean }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);



export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const initAuth = async () => {
      if (isMockSupabase) {
        const savedGuest = localStorage.getItem('connectmeet-guest');
        const savedDemo = localStorage.getItem('connectmeet-demo-user');
        if (savedGuest) {
          const parsed = JSON.parse(savedGuest);
          // Ensure role exists (migration for old data)
          if (!parsed.role) parsed.role = 'student';
          setUser(parsed);
          setToken('mock-guest-token');
        } else if (savedDemo) {
          const parsed = JSON.parse(savedDemo);
          if (!parsed.role) parsed.role = 'student';
          if (parsed.role === 'admin') {
            const customAdmin = localStorage.getItem('classmeet-custom-admin-profile');
            if (customAdmin) {
              const customParsed = JSON.parse(customAdmin);
              setUser(customParsed);
              setToken('mock-admin-token');
              setLoading(false);
              return;
            }
          }
          setUser(parsed);
          setToken('mock-jwt-token');
        } else {
          setUser(null);
          setToken(null);
        }
        setLoading(false);
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setToken(session.access_token);
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();

        setUser({
          id: session.user.id,
          email: session.user.email,
          fullName: profile?.full_name || session.user.user_metadata?.full_name || 'ConnectMeet Member',
          avatarUrl: profile?.avatar_url || session.user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.id}`,
          isGuest: false,
          role: (profile?.role as 'student' | 'faculty' | 'admin') || 'student'
        });
      }
      setLoading(false);
    };

    initAuth();

    if (!isMockSupabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session) {
          setToken(session.access_token);
          const { data: profile } = await supabase
            .from('users')
            .select('role')
            .eq('id', session.user.id)
            .single();
          const u: User = {
            id: session.user.id,
            email: session.user.email,
            fullName: session.user.user_metadata?.full_name || 'Member',
            avatarUrl: session.user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.id}`,
            isGuest: false,
            role: (profile?.role as 'student' | 'faculty' | 'admin') || 'student'
          };
          setUser(u);
        } else {
          setUser(null);
          setToken(null);
        }
      });
      return () => { subscription.unsubscribe(); };
    }
  }, []);

  const loginWithEmail = async (emailOrEnrollment: string, pass: string) => {
    if (isMockSupabase) {
      const input = emailOrEnrollment.trim().toLowerCase();

      // Check hardcoded or customized admin credentials first
      const currentAdmin = getAdminProfile();
      const currentAdminPass = getAdminPassword();
      const adminEmailLower = (currentAdmin.email || ADMIN_EMAIL).toLowerCase();
      if (input === adminEmailLower || input === ADMIN_EMAIL.toLowerCase()) {
        if (pass !== currentAdminPass && pass !== ADMIN_PASSWORD) return { error: 'Invalid admin password.' };
        const savedAdminProfile = localStorage.getItem('classmeet-custom-admin-profile');
        const adminUserToSet = savedAdminProfile ? JSON.parse(savedAdminProfile) : ADMIN_USER;
        setUser(adminUserToSet);
        setToken('mock-admin-token');
        localStorage.setItem('connectmeet-demo-user', JSON.stringify(adminUserToSet));
        localStorage.removeItem('connectmeet-guest');
        return {};
      }

      // Check pending registration status from localStorage (by email, enrollmentNo, or facultyId)
      const pendingRegs: any[] = JSON.parse(localStorage.getItem('classmeet-pending-registrations') || '[]');
      const reg = pendingRegs.find(r =>
        (r.email && r.email.toLowerCase() === input) ||
        (r.enrollmentNo && r.enrollmentNo.toLowerCase() === input) ||
        (r.facultyId && r.facultyId.toLowerCase() === input)
      );
      if (reg) {
        if (reg.status === 'pending') {
          return { error: '⏳ Your registration request is pending Admin approval. Please wait for the Admin to accept your account.' };
        }
        if (reg.status === 'rejected') {
          return { error: '❌ Your registration request was rejected by the Admin.' + (reg.rejectReason ? ` Reason: ${reg.rejectReason}` : '') };
        }
      }

      // Check if an existing approved user with this email, enrollmentNo, or facultyId is stored
      const allUsers: any[] = JSON.parse(localStorage.getItem('connectmeet-all-users') || '[]');
      const existingUser = allUsers.find(u =>
        (u.email && u.email.toLowerCase() === input) ||
        (u.enrollmentNo && u.enrollmentNo.toLowerCase() === input) ||
        (u.facultyId && u.facultyId.toLowerCase() === input)
      );

      // STRICT: No automatic account creation without registration & admin approval!
      if (!existingUser) {
        return { error: '❌ No account found with these credentials. Please register first and wait for Admin approval.' };
      }

      // Validate password if set during registration
      if (existingUser.password && existingUser.password !== pass && pass !== 'google-oauth-password') {
        return { error: '❌ Incorrect password. Please check your password and try again.' };
      }

      setUser(existingUser);
      setToken('mock-jwt-token');
      localStorage.setItem('connectmeet-demo-user', JSON.stringify(existingUser));
      localStorage.removeItem('connectmeet-guest');
      return {};
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email: emailOrEnrollment, password: pass });
    if (error) return { error: error.message };
    setToken(data.session?.access_token || null);
    return {};
  };

  const signupWithEmail = async (email: string, pass: string, fullName: string, role: 'student' | 'faculty' | 'admin' = 'student') => {
    if (isMockSupabase) {
      const u: User = {
        id: 'user-' + Math.random().toString(36).substring(2, 8),
        email,
        fullName: fullName || 'New Member',
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(fullName || email)}`,
        isGuest: false,
        role
      };
      setUser(u);
      setToken('mock-jwt-token');
      localStorage.setItem('connectmeet-demo-user', JSON.stringify(u));
      // Save to all-users list so login can recover role
      const allUsers: User[] = JSON.parse(localStorage.getItem('connectmeet-all-users') || '[]');
      const filtered = allUsers.filter(existing => existing.email !== email);
      localStorage.setItem('connectmeet-all-users', JSON.stringify([...filtered, u]));
      return {};
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: { data: { full_name: fullName } }
    });
    if (error) return { error: error.message };
    if (data.user) {
      await supabase.from('users').insert({
        id: data.user.id,
        email,
        full_name: fullName,
        avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(fullName)}`,
        role
      });
    }
    return {};
  };

  const loginWithGoogle = async () => {
    if (isMockSupabase) {
      const u: User = {
        id: 'google-demo-user',
        email: 'alex.google@classmeet.edu',
        fullName: 'Alex Mercer (Google Login)',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AlexMercer',
        isGuest: false,
        role: 'student'
      };
      setUser(u);
      setToken('mock-jwt-token');
      localStorage.setItem('connectmeet-demo-user', JSON.stringify(u));
      return {};
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + '/dashboard',
        queryParams: {
          prompt: 'select_account'
        }
      }
    });
    if (error) return { error: error.message };
    return {};
  };

  const setGuestSession = (guestName: string) => {
    const u: User = {
      id: 'guest-' + Math.random().toString(36).substring(2, 8),
      fullName: guestName || 'Guest User',
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(guestName || 'Guest')}`,
      isGuest: true,
      role: 'student'
    };
    setUser(u);
    setToken('mock-guest-token');
    localStorage.setItem('connectmeet-guest', JSON.stringify(u));
  };

  const updateProfile = async (updates: { fullName?: string; avatarUrl?: string; email?: string }) => {
    if (!user) return { error: 'Not authenticated' };
    const updatedUser: User = {
      ...user,
      fullName: updates.fullName !== undefined ? updates.fullName : user.fullName,
      avatarUrl: updates.avatarUrl !== undefined ? updates.avatarUrl : user.avatarUrl,
      email: updates.email !== undefined ? updates.email : user.email
    };
    setUser(updatedUser);
    if (updatedUser.role === 'admin') {
      localStorage.setItem('classmeet-custom-admin-profile', JSON.stringify(updatedUser));
    }
    try {
      const allUsers: any[] = JSON.parse(localStorage.getItem('connectmeet-all-users') || '[]');
      const updatedAllUsers = allUsers.map(u => (u.id === user.id ? { ...u, ...updatedUser } : u));
      localStorage.setItem('connectmeet-all-users', JSON.stringify(updatedAllUsers));
    } catch (e) {}

    if (isMockSupabase) {
      if (user.isGuest) localStorage.setItem('connectmeet-guest', JSON.stringify(updatedUser));
      else localStorage.setItem('connectmeet-demo-user', JSON.stringify(updatedUser));
      return {};
    }

    const { error } = await supabase
      .from('users')
      .update({ full_name: updatedUser.fullName, avatar_url: updatedUser.avatarUrl })
      .eq('id', user.id);
    if (error) return { error: error.message };
    return {};
  };

  const resetPassword = async (email: string) => {
    if (isMockSupabase) {
      return { success: true };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/reset-password'
    });
    if (error) return { error: error.message };
    return { success: true };
  };

  const changePassword = async (oldPass: string, newPass: string) => {
    if (!user) return { error: 'User is not logged in.' };

    if (user.role === 'admin') {
      const currentAdminPass = getAdminPassword();
      if (oldPass !== currentAdminPass && oldPass !== ADMIN_PASSWORD) {
        return { error: '❌ Incorrect current admin password.' };
      }
      if (newPass.length < 6) {
        return { error: '❌ New password must be at least 6 characters.' };
      }
      setAdminPasswordInStorage(newPass);
      return { success: true };
    }

    if (isMockSupabase) {
      const allUsers: any[] = JSON.parse(localStorage.getItem('connectmeet-all-users') || '[]');
      const existing = allUsers.find((u: any) => u.id === user.id || u.email === user.email);
      if (existing && existing.password && existing.password !== oldPass) {
        return { error: '❌ Incorrect current password.' };
      }
      if (newPass.length < 6) {
        return { error: '❌ New password must be at least 6 characters.' };
      }
      const updatedUsers = allUsers.map((u: any) =>
        u.id === user.id || u.email === user.email ? { ...u, password: newPass } : u
      );
      localStorage.setItem('connectmeet-all-users', JSON.stringify(updatedUsers));
      return { success: true };
    }

    const { error } = await supabase.auth.updateUser({ password: newPass });
    if (error) return { error: error.message };
    return { success: true };
  };

  const logout = async () => {
    localStorage.removeItem('connectmeet-demo-user');
    localStorage.removeItem('connectmeet-guest');
    if (!isMockSupabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setToken(null);
  };

  const role = user?.role ?? 'student';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isGuest: !!user?.isGuest,
        isAdmin: role === 'admin',
        isFaculty: role === 'faculty' || role === 'admin',
        isStudent: role === 'student',
        token,
        loginWithEmail,
        signupWithEmail,
        loginWithGoogle,
        logout,
        setGuestSession,
        updateProfile,
        resetPassword,
        changePassword
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
