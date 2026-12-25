import React from 'react';
import { Link } from 'react-router-dom';
import { Video, Home, ArrowLeft, ShieldAlert } from 'lucide-react';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-gradient-mesh text-center">
      <div className="w-full max-w-lg animate-in fade-in zoom-in-95 duration-400">
        <GlassCard className="!p-10 space-y-6 border-white/10 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-rose-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="w-20 h-20 rounded-[28px] bg-gradient-to-tr from-rose-600 via-purple-600 to-indigo-600 flex items-center justify-center mx-auto text-white shadow-xl shadow-rose-500/25 animate-bounce">
            <ShieldAlert className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-extrabold text-rose-500 uppercase tracking-widest">Error 404 • Not Found</span>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white font-['Outfit']">
              Chamber Disconnected
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-sm mx-auto">
              The video meeting ID or dashboard route you are searching for does not exist or the signaling conference session has permanently expired.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/dashboard" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full font-bold shadow-xl" icon={<Home className="w-5 h-5" />}>
                Go to Dashboard
              </Button>
            </Link>
            <Link to="/" className="w-full sm:w-auto">
              <Button variant="secondary" size="lg" className="w-full font-bold" icon={<ArrowLeft className="w-5 h-5" />}>
                Return Home
              </Button>
            </Link>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default NotFound;
