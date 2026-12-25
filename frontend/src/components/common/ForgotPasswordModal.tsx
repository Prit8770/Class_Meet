import React, { useState } from 'react';
import { X, Mail, Phone, Lock, CheckCircle2, ArrowRight, ShieldCheck, RefreshCw, KeyRound, Sparkles } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { Button } from './Button';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState<'input' | 'otp' | 'password' | 'success'>('input');

  // Step 1: Identifier
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Step 2: OTP
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');

  // Step 3: New Password
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  if (!isOpen) return null;

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('Please enter your Gmail address or Mobile number.');
      return;
    }
    setError(null);
    // Generate a realistic 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredOtp.trim() !== generatedOtp) {
      setError('Invalid OTP code. Please check the code and try again.');
      return;
    }
    setError(null);
    setStep('password');
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match. Please verify.');
      return;
    }
    setError(null);
    setStep('success');
  };

  const handleResetComplete = () => {
    // Reset internal state and close modal
    setStep('input');
    setIdentifier('');
    setEnteredOtp('');
    setNewPassword('');
    setConfirmNewPassword('');
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <GlassCard className="w-full max-w-md !p-8 shadow-2xl border-white/20 relative overflow-hidden animate-in zoom-in-95 duration-200 bg-slate-900 text-white">

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Icon & Title */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-[20px] bg-primary-500/15 border border-primary-500/30 flex items-center justify-center mx-auto mb-3 text-primary-400">
            {step === 'success' ? <CheckCircle2 className="w-8 h-8 text-emerald-400" /> : <KeyRound className="w-8 h-8" />}
          </div>
          <h3 className="text-2xl font-extrabold font-['Outfit']">
            {step === 'input' && 'Reset Password'}
            {step === 'otp' && 'OTP Verification'}
            {step === 'password' && 'Create New Password'}
            {step === 'success' && 'Password Reset Complete!'}
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            {step === 'input' && 'Enter your registered Gmail or Mobile number to receive an OTP code.'}
            {step === 'otp' && `Enter the 6-digit OTP sent to ${identifier}`}
            {step === 'password' && 'Enter your new password below.'}
            {step === 'success' && 'Your password has been successfully updated.'}
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-[14px] bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* ── STEP 1: Enter Gmail or Mobile Number ── */}
        {step === 'input' && (
          <form onSubmit={handleSendOtp} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Gmail Address or Mobile Number
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. student@gmail.com or 9876543210"
                  className="w-full pl-12 pr-4 py-3.5 rounded-[14px] bg-slate-800 border border-white/10 text-white placeholder:text-slate-500 text-sm font-medium focus:ring-2 focus:ring-primary-500 focus:outline-none"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5 ml-1">
                A 6-digit OTP verification code will be sent instantly.
              </p>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full font-bold shadow-lg" icon={<ArrowRight className="w-4 h-4" />}>
              Send OTP Code
            </Button>
          </form>
        )}

        {/* ── STEP 2: Verify 6-Digit OTP ── */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            {/* Demo OTP Banner with quick autofill */}
            <div className="p-3.5 rounded-[16px] bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs space-y-2">
              <div className="flex items-center justify-between font-bold">
                <span className="flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-amber-400" /> Demo OTP Code:</span>
                <span className="font-mono text-base text-white bg-amber-500/30 px-2 py-0.5 rounded-md tracking-wider">{generatedOtp}</span>
              </div>
              <button
                type="button"
                onClick={() => setEnteredOtp(generatedOtp)}
                className="w-full py-1.5 rounded-[8px] bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-[11px] font-bold transition-colors"
              >
                Click to Auto-fill OTP: {generatedOtp}
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Enter 6-Digit OTP Code
              </label>
              <input
                type="text"
                maxLength={6}
                required
                value={enteredOtp}
                onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="• • • • • •"
                className="w-full py-3.5 px-4 text-center tracking-[0.5em] font-mono text-xl font-bold rounded-[14px] bg-slate-800 border border-white/15 text-primary-400 focus:ring-2 focus:ring-primary-500 focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep('input')}
                className="flex-1 py-3 rounded-[14px] bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-400 transition-colors"
              >
                Back
              </button>
              <Button type="submit" variant="primary" size="lg" className="flex-2 font-bold shadow-lg">
                Verify OTP
              </Button>
            </div>
          </form>
        )}

        {/* ── STEP 3: Create New Password ── */}
        {step === 'password' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                New Password
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-800 border border-white/10 text-white text-sm font-medium focus:ring-2 focus:ring-primary-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Confirm New Password
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full pl-12 pr-4 py-3 rounded-[14px] bg-slate-800 border border-white/10 text-white text-sm font-medium focus:ring-2 focus:ring-primary-500 focus:outline-none"
                />
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full font-bold shadow-lg !bg-emerald-600 hover:!bg-emerald-700">
              Save New Password
            </Button>
          </form>
        )}

        {/* ── STEP 4: Reset Success ── */}
        {step === 'success' && (
          <div className="text-center space-y-5 animate-in zoom-in-95 duration-200">
            <div className="p-4 rounded-[16px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-sm font-semibold">
              ✨ Your password has been successfully updated! You can now log in using your new password.
            </div>
            <Button
              variant="primary"
              size="lg"
              onClick={handleResetComplete}
              className="w-full font-bold !bg-emerald-600 hover:!bg-emerald-700 shadow-lg"
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Back to Login
            </Button>
          </div>
        )}
      </GlassCard>
    </div>
  );
};
