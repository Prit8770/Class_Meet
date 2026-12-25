import React, { useState, useRef } from 'react';
import { User, Mail, Shield, Camera, Award, Clock, Calendar, CheckCircle, Loader2, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { uploadStorageFile } from '../config/supabase';
import { ChangePasswordModal } from '../components/common/ChangePasswordModal';

export const Profile: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || 'Sarah Connor');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah`);
  const [email, setEmail] = useState(user?.email || 'sarah.connor@connectmeet.io');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

  React.useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setAvatarUrl(user.avatarUrl || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const result = await uploadStorageFile(file);
    setIsUploading(false);

    if (result.url) {
      setAvatarUrl(result.url);
    } else {
      alert(`Image upload error: ${result.error}`);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    await updateProfile({ fullName: fullName.trim(), avatarUrl, email: email.trim() });
    setIsUpdating(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] pt-8 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Page Title Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white font-['Outfit']">
          Member Profile & Identity
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Manage your personal display information and view cumulative conference metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Column: Avatar & Quick Stats Card (5 Cols) */}
        <GlassCard className="md:col-span-5 !p-6 flex flex-col items-center text-center space-y-6">
          <div className="relative group">
            <img
              src={avatarUrl}
              alt={fullName}
              className="w-32 h-32 sm:w-36 sm:h-36 rounded-[28px] object-cover border-2 border-white/20 shadow-2xl bg-primary-600/20"
            />
            
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarChange}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="absolute inset-0 rounded-[28px] bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity gap-1 text-xs font-bold"
            >
              {isUploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Camera className="w-6 h-6" />}
              <span>Change Photo</span>
            </button>
          </div>

          <div className="space-y-1 w-full border-b border-slate-200 dark:border-white/10 pb-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white font-['Outfit']">{user?.fullName || fullName}</h3>
            <p className="text-xs font-semibold text-primary-500 uppercase tracking-wider">{user?.role === 'admin' ? 'System Administrator & Host' : 'Authorized Conference Host'}</p>
          </div>

          {/* Cumulative Statistics Metrics */}
          <div className="w-full space-y-3 text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Conference Career Stats</span>

            <div className="flex items-center justify-between p-3 rounded-[16px] bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-5 h-5 text-indigo-400" />
                <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">Meetings Organized</span>
              </div>
              <span className="text-base font-extrabold text-slate-900 dark:text-white">24</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-[16px] bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
              <div className="flex items-center gap-2.5">
                <Clock className="w-5 h-5 text-amber-400" />
                <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">Total Call Hours</span>
              </div>
              <span className="text-base font-extrabold text-emerald-500">18.4 hrs</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-[16px] bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
              <div className="flex items-center gap-2.5">
                <Award className="w-5 h-5 text-purple-400" />
                <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">Account Tier</span>
              </div>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-gradient-to-r from-primary-600 to-purple-600 text-white font-bold">
                PRO HOST
              </span>
            </div>
          </div>
        </GlassCard>

        {/* Right Column: Edit Details Form (7 Cols) */}
        <GlassCard className="md:col-span-7 !p-8 space-y-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white font-['Outfit'] pb-4 border-b border-slate-200 dark:border-white/10">
            Edit Account Information
          </h2>

          {savedSuccess && (
            <div className="p-4 rounded-[16px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm flex items-center gap-2 font-semibold">
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
              <span>Your changes have been updated across the platform!</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                Display Full Name
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/15 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
                Email Address / Login Credential
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/15 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:outline-none transition-all"
                />
              </div>
              <p className="text-[11px] text-primary-400 font-medium mt-1">
                ⚡ Updating this email will permanently change your login identity across the entire system.
              </p>
            </div>

            <div className="p-5 rounded-[18px] bg-primary-500/5 border border-primary-500/20 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-extrabold text-primary-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-4 h-4" /> Cryptographic Security & Passwords
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowChangePasswordModal(true)}
                  icon={<KeyRound className="w-4 h-4 text-primary-400" />}
                  className="font-bold border-primary-500/30 text-primary-400 hover:text-white"
                >
                  Change Password
                </Button>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Your credentials are shielded with bcrypt salting and authentication tokens. Click above to update your secret passkey anytime.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isUpdating}
                className="w-full sm:w-auto font-bold px-8 shadow-xl"
              >
                Save Identity Settings
              </Button>
            </div>
          </form>
        </GlassCard>

      </div>

      <ChangePasswordModal
        isOpen={showChangePasswordModal}
        onClose={() => setShowChangePasswordModal(false)}
      />
    </div>
  );
};

export default Profile;
