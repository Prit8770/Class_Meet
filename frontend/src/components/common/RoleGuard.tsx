import React from 'react';
import { Navigate } from 'react-router-dom';
import { ShieldX, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GlassCard } from './GlassCard';

interface RoleGuardProps {
  allowedRoles: Array<'student' | 'faculty' | 'admin'>;
  children: React.ReactNode;
  redirectTo?: string;
}

/**
 * RoleGuard — Restricts access to a route based on user role.
 * If the user does not have an allowed role, shows a friendly denial screen
 * and redirects after a delay (or you can pass redirectTo for instant redirect).
 */
export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRoles, children, redirectTo }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) return null;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const userRole = user?.role ?? 'student';
  const hasAccess = allowedRoles.includes(userRole);

  if (!hasAccess) {
    if (redirectTo) return <Navigate to={redirectTo} replace />;

    return (
      <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center p-4 bg-gradient-mesh">
        <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-400">
          <GlassCard className="!p-10 text-center space-y-6 shadow-2xl border-rose-500/20">
            <div className="w-20 h-20 rounded-[24px] bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
              <ShieldX className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white font-['Outfit']">
                Access Restricted
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                This area is only accessible to{' '}
                <strong className="text-rose-500">
                  {allowedRoles.map(r => r.charAt(0).toUpperCase() + r.slice(1)).join(' / ')}
                </strong>{' '}
                accounts.
              </p>
            </div>

            <div className="p-4 rounded-[16px] bg-amber-500/10 border border-amber-500/20 text-sm text-amber-600 dark:text-amber-400 flex items-start gap-3 text-left">
              <Lock className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>
                Your current role is{' '}
                <strong className="capitalize">{userRole}</strong>. Students can only join meetings.
                Contact your faculty or admin to request elevated access.
              </span>
            </div>

            <a
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[14px] bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm transition-colors shadow-lg shadow-primary-500/30"
            >
              Return to Dashboard
            </a>
          </GlassCard>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default RoleGuard;
