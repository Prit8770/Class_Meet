import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Mail, Lock, LogIn, Globe, AlertCircle, ArrowRight,
  GraduationCap, BookOpen, Shield, Eye, EyeOff, Crown
} from 'lucide-react';
import { useAuth, ADMIN_EMAIL, ADMIN_PASSWORD, getAdminProfile, getAdminPassword } from '../context/AuthContext';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { GoogleAccountModal, GoogleAccount } from '../components/common/GoogleAccountModal';
import { ForgotPasswordModal } from '../components/common/ForgotPasswordModal';

type ActiveTab = 'student' | 'faculty' | 'admin';

const tabs: { id: ActiveTab; label: string; Icon: React.ElementType; color: string; activeClass: string; iconColor: string }[] = [
  {
    id: 'student',
    label: 'Student Login',
    Icon: GraduationCap,
    color: 'sky',
    activeClass: 'bg-sky-500 text-white shadow-lg shadow-sky-500/30',
    iconColor: 'text-sky-200'
  },
  {
    id: 'faculty',
    label: 'Faculty Login',
    Icon: BookOpen,
    color: 'emerald',
    activeClass: 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30',
    iconColor: 'text-emerald-200'
  },
  {
    id: 'admin',
    label: 'Admin Login',
    Icon: Shield,
    color: 'rose',
    activeClass: 'bg-rose-600 text-white shadow-lg shadow-rose-500/30',
    iconColor: 'text-rose-200'
  }
];

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState<ActiveTab>(
    (location.state as { tab?: ActiveTab } | null)?.tab ?? 'student'
  );

  React.useEffect(() => {
    const passedTab = (location.state as { tab?: ActiveTab } | null)?.tab;
    if (passedTab) {
      setActiveTab(passedTab);
    }
  }, [location.state]);

  // Student / Faculty form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  // Admin form state (separate)
  const [adminEmail, setAdminEmail] = useState(() => getAdminProfile().email);
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminLoading, setAdminLoading] = useState(false);

  const [showGoogleModal, setShowGoogleModal] = useState(false);

  const { loginWithEmail, resetPassword } = useAuth();

  // Reset errors when switching tabs
  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    setError(null);
    setAdminError(null);
    setResetSent(false);
  };

  // Student / Faculty login
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const result = await loginWithEmail(email, password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      navigate('/dashboard');
    }
  };

  // Admin login — ONLY accepts the hardcoded admin credentials
  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);

    const currentAdmin = getAdminProfile();
    const currentAdminPass = getAdminPassword();
    const inputEmail = (adminEmail || '').trim().toLowerCase();
    const adminEmailLower = (currentAdmin.email || ADMIN_EMAIL).toLowerCase();
    if (inputEmail !== adminEmailLower && inputEmail !== ADMIN_EMAIL.toLowerCase()) {
      setAdminError('Invalid admin credentials. Access denied.');
      return;
    }
    if (adminPassword !== currentAdminPass && adminPassword !== ADMIN_PASSWORD) {
      setAdminError('Invalid admin password. Access denied.');
      return;
    }

    setAdminLoading(true);
    const result = await loginWithEmail(adminEmail || '', adminPassword);
    setAdminLoading(false);

    if (result.error) {
      setAdminError(result.error);
    } else {
      navigate('/admin');
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setShowGoogleModal(true);
  };

  const handleSelectGoogleAccount = async (acc: GoogleAccount) => {
    setShowGoogleModal(false);
    setError(null);
    setEmail(acc.email);
    const result = await loginWithEmail(acc.email, 'google-oauth-password');
    if (result.error) {
      setError(result.error);
    } else {
      navigate('/dashboard');
    }
  };

  const [showForgotModal, setShowForgotModal] = useState(false);

  const handleForgotPassword = () => {
    setShowForgotModal(true);
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center p-4 bg-gradient-mesh">
      <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-400">

        {/* ── 3 Distinct Navigation Tabs: Student Login | Faculty Login | Admin Login ── */}
        <div className="flex gap-1.5 mb-5 p-1.5 rounded-[20px] bg-black/10 dark:bg-white/5 border border-black/5 dark:border-white/10">
          {tabs.map((tab) => {
            const Icon = tab.Icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-2 rounded-[14px] text-xs sm:text-sm font-bold transition-all duration-200 ${
                  isActive
                    ? tab.activeClass
                    : 'text-slate-500 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-white/5'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? tab.iconColor : ''}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 🎓 Student Login Page */}
        {activeTab === 'student' && (
          <GlassCard className="!p-8 shadow-2xl border-sky-500/20 animate-in fade-in duration-200">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-[20px] bg-sky-500/15 border border-sky-500/30 flex items-center justify-center mx-auto mb-4 text-sky-500">
                <GraduationCap className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white font-['Outfit']">
                Student Login
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Sign in to join your class meetings & lectures.
              </p>
            </div>

            {error && (
              <div className="mb-5 p-4 rounded-[16px] bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {resetSent && (
              <div className="mb-5 p-4 rounded-[16px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm">
                ✨ Password reset instructions sent to <strong>{email}</strong>.
              </div>
            )}

            {/* Google Sign-In */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full py-3 px-4 rounded-[16px] bg-white dark:bg-slate-800 text-slate-800 dark:text-white font-bold text-sm border border-slate-300 dark:border-white/10 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all flex items-center justify-center gap-3 mb-6"
            >
              <Globe className="w-5 h-5 text-indigo-500" />
              Continue with Google
            </button>

            <div className="relative flex py-2 items-center mb-5">
              <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
              <span className="flex-shrink mx-4 text-xs text-slate-400 font-semibold uppercase tracking-wider">or sign in with email</span>
              <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Enrollment Number or Student Gmail
                </label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={email}
                    required
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. 21012011001 or student@gmail.com"
                    className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none transition-all text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs text-sky-500 font-semibold hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <Lock className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    required
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-12 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none transition-all text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={loading}
                className="w-full !mt-6 !bg-sky-600 hover:!bg-sky-700 shadow-sky-500/30 font-bold"
                icon={<LogIn className="w-5 h-5" />}
              >
                Sign In as Student
              </Button>
            </form>

            <div className="mt-7 text-center text-xs text-slate-500 dark:text-slate-400">
              Don't have a student account?{' '}
              <Link to="/signup" state={{ role: 'student' }} className="text-sky-500 font-bold hover:underline inline-flex items-center gap-1">
                Create account <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </GlassCard>
        )}

        {/* 📖 Faculty Login Page */}
        {activeTab === 'faculty' && (
          <GlassCard className="!p-8 shadow-2xl border-emerald-500/20 animate-in fade-in duration-200">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-[20px] bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4 text-emerald-500">
                <BookOpen className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white font-['Outfit']">
                Faculty Login
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Sign in to host and manage your class rooms.
              </p>
            </div>

            {error && (
              <div className="mb-5 p-4 rounded-[16px] bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {resetSent && (
              <div className="mb-5 p-4 rounded-[16px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm">
                ✨ Password reset instructions sent to <strong>{email}</strong>.
              </div>
            )}

            {/* Google Sign-In */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full py-3 px-4 rounded-[16px] bg-white dark:bg-slate-800 text-slate-800 dark:text-white font-bold text-sm border border-slate-300 dark:border-white/10 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all flex items-center justify-center gap-3 mb-6"
            >
              <Globe className="w-5 h-5 text-indigo-500" />
              Continue with Google
            </button>

            <div className="relative flex py-2 items-center mb-5">
              <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
              <span className="flex-shrink mx-4 text-xs text-slate-400 font-semibold uppercase tracking-wider">or sign in with email</span>
              <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Faculty ID or Faculty Gmail
                </label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={email}
                    required
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. FAC101 or faculty@gmail.com"
                    className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs text-emerald-500 font-semibold hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <Lock className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    required
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-12 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={loading}
                className="w-full !mt-6 !bg-emerald-600 hover:!bg-emerald-700 shadow-emerald-500/30 font-bold"
                icon={<LogIn className="w-5 h-5" />}
              >
                Sign In as Faculty
              </Button>
            </form>

            <div className="mt-7 text-center text-xs text-slate-500 dark:text-slate-400">
              Don't have a faculty account?{' '}
              <Link to="/signup" state={{ role: 'faculty' }} className="text-emerald-500 font-bold hover:underline inline-flex items-center gap-1">
                Create account <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </GlassCard>
        )}

        {/* 🛡️ Admin Login Page */}
        {activeTab === 'admin' && (
          <div className="relative animate-in fade-in duration-200">
            <div className="absolute inset-0 rounded-[24px] bg-gradient-to-br from-slate-900 via-rose-950/60 to-slate-900 pointer-events-none" />
            <div className="absolute top-0 right-0 w-40 h-40 bg-rose-600/15 rounded-full blur-2xl pointer-events-none" />

            <GlassCard className="!p-8 shadow-2xl border-rose-500/25 bg-slate-900/90 backdrop-blur-2xl relative z-10">

              <div className="text-center mb-8">
                <div className="w-20 h-20 rounded-[24px] bg-gradient-to-br from-rose-600 to-red-700 flex items-center justify-center mx-auto mb-4 shadow-2xl shadow-rose-500/30 relative">
                  <Shield className="w-9 h-9 text-white" />
                  <div className="absolute -top-1.5 -right-1.5 w-7 h-7 rounded-full bg-amber-400 border-2 border-slate-900 flex items-center justify-center">
                    <Crown className="w-3.5 h-3.5 text-slate-900" />
                  </div>
                </div>
                <h2 className="text-3xl font-extrabold text-white font-['Outfit']">
                  Admin Portal
                </h2>
                <p className="text-sm text-rose-300/70 mt-2">
                  Restricted access — Authorized personnel only
                </p>
                <div className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold">
                  <Shield className="w-3.5 h-3.5" />
                  Class Meet Administration
                </div>
              </div>

              {adminError && (
                <div className="mb-5 p-4 rounded-[16px] bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>{adminError}</span>
                </div>
              )}

              <form onSubmit={handleAdminSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Admin Email
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="absolute left-4 w-5 h-5 text-rose-400/60 pointer-events-none" />
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="admin@classmeet.edu"
                      className="w-full pl-12 pr-4 py-3.5 rounded-[14px] bg-slate-800/80 border border-rose-500/20 text-white placeholder:text-slate-500 text-sm font-medium focus:ring-2 focus:ring-rose-500 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Admin Password
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-4 w-5 h-5 text-rose-400/60 pointer-events-none" />
                    <input
                      type={showAdminPassword ? 'text' : 'password'}
                      required
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-12 pr-12 py-3.5 rounded-[14px] bg-slate-800/80 border border-rose-500/20 text-white placeholder:text-slate-500 text-sm font-medium focus:ring-2 focus:ring-rose-500 focus:outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPassword(!showAdminPassword)}
                      className="absolute right-4 text-slate-400 hover:text-white transition-colors"
                    >
                      {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={adminLoading}
                    className="w-full py-4 px-6 rounded-[16px] bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 text-white font-bold text-sm shadow-2xl shadow-rose-500/30 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                  >
                    {adminLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Authenticating...
                      </>
                    ) : (
                      <>
                        <Shield className="w-5 h-5" />
                        Access Admin Panel
                      </>
                    )}
                  </button>
                </div>
              </form>

              <p className="text-center text-xs text-slate-600 mt-6">
                Admin access is restricted. Not an admin?{' '}
                <button
                  onClick={() => handleTabChange('student')}
                  className="text-sky-400 hover:text-sky-300 font-semibold hover:underline"
                >
                  Student Login
                </button>
                {' '}or{' '}
                <button
                  onClick={() => handleTabChange('faculty')}
                  className="text-emerald-400 hover:text-emerald-300 font-semibold hover:underline"
                >
                  Faculty Login
                </button>
              </p>
            </GlassCard>
          </div>
        )}
      </div>

      {/* Google Account Picker Modal */}
      <GoogleAccountModal
        isOpen={showGoogleModal}
        onClose={() => setShowGoogleModal(false)}
        onSelectAccount={handleSelectGoogleAccount}
      />

      {/* Forgot Password OTP Modal */}
      <ForgotPasswordModal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
      />
    </div>
  );
};

export default Login;
