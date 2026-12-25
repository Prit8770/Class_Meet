import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Shield, AlertCircle, Crown, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth, ADMIN_EMAIL, ADMIN_PASSWORD, getAdminProfile, getAdminPassword } from '../context/AuthContext';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';

export const AdminLogin: React.FC = () => {
  const [email, setEmail] = useState(() => getAdminProfile().email);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { loginWithEmail } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation — allows persistent updated admin email
    const currentAdmin = getAdminProfile();
    const currentAdminPass = getAdminPassword();
    const inputEmail = (email || '').trim().toLowerCase();
    const adminEmailLower = (currentAdmin.email || ADMIN_EMAIL).toLowerCase();
    if (inputEmail !== adminEmailLower && inputEmail !== ADMIN_EMAIL.toLowerCase()) {
      setError('Invalid admin credentials. Access denied.');
      return;
    }
    if (password !== currentAdminPass && password !== ADMIN_PASSWORD) {
      setError('Invalid admin password. Access denied.');
      return;
    }

    setLoading(true);
    const result = await loginWithEmail(email || '', password);
    setLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      navigate('/admin');
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Dark red gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-rose-950/40 to-slate-900 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[300px] bg-red-900/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-400 relative z-10">

        {/* Back link */}
        <Link to="/login" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors mb-6 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Student / Faculty Login
        </Link>

        <GlassCard className="!p-8 shadow-2xl border-rose-500/20 bg-slate-900/80 backdrop-blur-2xl">

          {/* Header */}
          <div className="text-center mb-8">
            {/* Admin Shield Icon */}
            <div className="w-20 h-20 rounded-[24px] bg-gradient-to-br from-rose-600 to-red-700 flex items-center justify-center mx-auto mb-4 shadow-2xl shadow-rose-500/30 relative">
              <Shield className="w-9 h-9 text-white" />
              <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-400 border-2 border-slate-900 flex items-center justify-center">
                <Crown className="w-3 h-3 text-slate-900" />
              </div>
            </div>

            <h2 className="text-3xl font-extrabold text-white font-['Outfit']">
              Admin Portal
            </h2>
            <p className="text-sm text-rose-300/70 mt-2">
              Restricted access — Authorized personnel only
            </p>

            {/* Warning badge */}
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold">
              <Shield className="w-3.5 h-3.5" />
              Class Meet Administration System
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-6 p-4 rounded-[16px] bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Admin Email
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-4 w-5 h-5 text-rose-400/60 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@classmeet.edu"
                  className="w-full pl-12 pr-4 py-3.5 rounded-[14px] bg-slate-800/80 border border-rose-500/20 text-white placeholder:text-slate-500 text-sm font-medium focus:ring-2 focus:ring-rose-500 focus:outline-none transition-all focus:border-rose-500/50"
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
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-3.5 rounded-[14px] bg-slate-800/80 border border-rose-500/20 text-white placeholder:text-slate-500 text-sm font-medium focus:ring-2 focus:ring-rose-500 focus:outline-none transition-all focus:border-rose-500/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-slate-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 px-6 rounded-[16px] bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 text-white font-bold text-sm shadow-2xl shadow-rose-500/30 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
              >
                {loading ? (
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

          {/* Divider */}
          <div className="mt-8 pt-6 border-t border-white/10">
            <p className="text-center text-xs text-slate-500">
              Admin access is restricted to authorized personnel only.
              <br />
              If you are a student or faculty,{' '}
              <Link to="/login" className="text-primary-400 hover:text-primary-300 font-semibold hover:underline">
                login here
              </Link>.
            </p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default AdminLogin;
