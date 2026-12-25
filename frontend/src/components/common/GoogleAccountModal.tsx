import React, { useState } from 'react';
import { X, UserPlus, Check, Sparkles } from 'lucide-react';
import { GlassCard } from './GlassCard';

export interface GoogleAccount {
  name: string;
  email: string;
  avatar: string;
}

const DEMO_GOOGLE_ACCOUNTS: GoogleAccount[] = [];

interface GoogleAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAccount: (account: GoogleAccount) => void;
}

export const GoogleAccountModal: React.FC<GoogleAccountModalProps> = ({
  isOpen,
  onClose,
  onSelectAccount
}) => {
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(true);

  if (!isOpen) return null;

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail) return;
    const name = customName || customEmail.split('@')[0].toUpperCase();
    onSelectAccount({
      name,
      email: customEmail,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(customEmail)}`
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <GlassCard className="w-full max-w-md !p-0 shadow-2xl border-white/20 overflow-hidden animate-in zoom-in-95 duration-200 bg-white dark:bg-slate-900 text-slate-900 dark:text-white">

        {/* Modal Header */}
        <div className="p-6 pb-4 border-b border-slate-200 dark:border-white/10 relative text-center">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Google G Logo */}
          <div className="w-12 h-12 rounded-full bg-white shadow-md border border-slate-200 flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
          </div>

          <h3 className="text-xl font-bold font-['Outfit']">Choose an account</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            to continue to <strong className="text-primary-600 dark:text-primary-400">Class Meet</strong>
          </p>
        </div>

        {/* Account Selector List */}
        <div className="p-4 space-y-2 max-h-80 overflow-y-auto">
          {DEMO_GOOGLE_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              onClick={() => onSelectAccount(account)}
              className="w-full p-3.5 rounded-[16px] flex items-center gap-3.5 hover:bg-slate-100 dark:hover:bg-white/10 transition-all duration-150 text-left border border-slate-200/50 dark:border-white/5 group"
            >
              <img
                src={account.avatar}
                alt={account.name}
                className="w-10 h-10 rounded-full border border-slate-300 dark:border-white/20 bg-slate-100 flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                  {account.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate font-mono">
                  {account.email}
                </p>
              </div>
            </button>
          ))}

          {/* Add / Use another account option */}
          {!showCustomInput ? (
            <button
              onClick={() => setShowCustomInput(true)}
              className="w-full p-3.5 rounded-[16px] flex items-center gap-3.5 hover:bg-slate-100 dark:hover:bg-white/10 transition-all duration-150 text-left border border-dashed border-slate-300 dark:border-white/20 text-slate-600 dark:text-slate-300 font-semibold text-sm"
            >
              <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-white/10 flex items-center justify-center flex-shrink-0">
                <UserPlus className="w-5 h-5 text-slate-500 dark:text-slate-300" />
              </div>
              <span>Use another Google account</span>
            </button>
          ) : (
            <form onSubmit={handleCustomSubmit} className="p-3.5 rounded-[16px] bg-slate-100 dark:bg-slate-800/80 space-y-3 animate-in fade-in duration-200">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Enter Google Account Details</p>
              <input
                type="text"
                value={customName}
                onChange={e => setCustomName(e.target.value)}
                placeholder="Full Name (e.g. Pritam Dabhi)"
                className="w-full px-3.5 py-2.5 rounded-[10px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/10 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <input
                type="email"
                required
                value={customEmail}
                onChange={e => setCustomEmail(e.target.value)}
                placeholder="Google Email (e.g. user@gmail.com)"
                className="w-full px-3.5 py-2.5 rounded-[10px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/10 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <div className="flex gap-2 justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setShowCustomInput(false)}
                  className="px-3 py-1.5 rounded-[8px] text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-[8px] bg-primary-600 text-white text-xs font-bold hover:bg-primary-700 shadow-md"
                >
                  Continue with this Email
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900/50 text-[11px] text-slate-500 dark:text-slate-400 text-center">
          To continue, Google will share your name, email address, and profile picture with Class Meet.
        </div>
      </GlassCard>
    </div>
  );
};
